const crypto = require('crypto');
const nodemailer = require('nodemailer');
const config = require('./config');
const redisClient = require('./redis-client');
const { validateInvitationPassword } = require('./invitation-validation');

const INVITATION_TTL_SECONDS = 48 * 60 * 60;

const INVITATION_COPY = {
    IT: {
        subject: (admin, company) => `${admin} ti ha invitato a collaborare su ${company}`,
        greeting: 'Ciao',
        invitedBy: (admin, email, company) => `<strong>${admin}</strong> (${email}) ti ha invitato a unirti a <strong>${company}</strong>.`,
        invitedByText: (admin, email, company) => `${admin} (${email}) ti ha invitato a unirti a ${company}.`,
        instruction: 'Per accettare l’invito, clicca sul pulsante qui sotto. Se hai già un account con questo indirizzo e-mail, accedi con le tue credenziali; altrimenti imposta una nuova password.',
        accept: 'Accetta invito e attiva account',
        expiry: 'Nota di sicurezza: per proteggere il tuo account, questo link è personale e scadrà tra 48 ore. Se il link dovesse scadere, chiedi al tuo amministratore di inviarti un nuovo invito.',
        ignore: 'Se non ti aspettavi questo invito o pensi ci sia stato un errore, puoi ignorare questa e-mail.',
        signoff: 'A presto,',
        team: (company) => `Il team di ${company}`
    },
    GB: {
        subject: (admin, company) => `${admin} invited you to collaborate on ${company}`,
        greeting: 'Hello',
        invitedBy: (admin, email, company) => `<strong>${admin}</strong> (${email}) invited you to join <strong>${company}</strong>.`,
        invitedByText: (admin, email, company) => `${admin} (${email}) invited you to join ${company}.`,
        instruction: 'To accept the invitation, click the button below. If you already have an account with this e-mail address, sign in with your credentials; otherwise, set a new password.',
        accept: 'Accept invitation and activate account',
        expiry: 'Security note: to protect your account, this personal link expires in 48 hours. If it expires, ask your administrator to send you a new invitation.',
        ignore: 'If you were not expecting this invitation or think it was sent by mistake, you can ignore this e-mail.',
        signoff: 'Best regards,',
        team: (company) => `The ${company} team`
    },
    ES: {
        subject: (admin, company) => `${admin} te ha invitado a colaborar en ${company}`,
        greeting: 'Hola',
        invitedBy: (admin, email, company) => `<strong>${admin}</strong> (${email}) te ha invitado a unirte a <strong>${company}</strong>.`,
        invitedByText: (admin, email, company) => `${admin} (${email}) te ha invitado a unirte a ${company}.`,
        instruction: 'Para aceptar la invitación, haz clic en el botón siguiente. Si ya tienes una cuenta con esta dirección de correo electrónico, inicia sesión; de lo contrario, establece una nueva contraseña.',
        accept: 'Aceptar invitación y activar cuenta',
        expiry: 'Nota de seguridad: para proteger tu cuenta, este enlace personal caducará en 48 horas. Si caduca, pide a tu administrador que te envíe una nueva invitación.',
        ignore: 'Si no esperabas esta invitación o crees que se ha enviado por error, puedes ignorar este correo.',
        signoff: 'Un saludo,',
        team: (company) => `El equipo de ${company}`
    },
    CN: {
        subject: (admin, company) => `${admin} 邀请您加入 ${company}`,
        greeting: '您好',
        invitedBy: (admin, email, company) => `<strong>${admin}</strong>（${email}）邀请您加入 <strong>${company}</strong>。`,
        invitedByText: (admin, email, company) => `${admin}（${email}）邀请您加入 ${company}。`,
        instruction: '要接受邀请，请点击下方按钮。如果您已使用此电子邮箱注册，请使用现有凭据登录；否则，请设置新密码。',
        accept: '接受邀请并激活账户',
        expiry: '安全提示：为保护您的账户，此个人链接将在 48 小时后失效。如链接过期，请联系管理员重新发送邀请。',
        ignore: '如果您没有预期收到此邀请，或认为邮件有误，可以忽略此邮件。',
        signoff: '此致，',
        team: (company) => `${company} 团队`
    }
};

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

function safeHeader(value) {
    return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function invitationKey(token) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    return `collaborator-invitation:${tokenHash}`;
}

function lockKey(token) {
    return `${invitationKey(token)}:lock`;
}

function accountInvitationKey(accountId) {
    return `collaborator-invitation-account:${accountId}`;
}

function getPublicBaseUrl() {
    if (!config.AppBaseUrl) {
        const error = new Error('APP_BASE_URL must be configured to send collaborator invitations.');
        error.code = 'INVITATION_NOT_CONFIGURED';
        throw error;
    }
    let appUrl;
    try {
        appUrl = new URL(config.AppBaseUrl);
    } catch (cause) {
        const error = new Error('APP_BASE_URL must be a valid absolute URL.');
        error.code = 'INVITATION_NOT_CONFIGURED';
        error.cause = cause;
        throw error;
    }
    if (!['http:', 'https:'].includes(appUrl.protocol)
        || appUrl.username
        || appUrl.password
        || appUrl.search
        || appUrl.hash
        || (appUrl.protocol !== 'https:'
            && !['localhost', '127.0.0.1', '::1'].includes(appUrl.hostname))) {
        const error = new Error('APP_BASE_URL must use HTTPS (except for localhost).');
        error.code = 'INVITATION_NOT_CONFIGURED';
        throw error;
    }
    return appUrl.toString().replace(/\/+$/, '');
}

function assertInvitationDeliveryConfigured() {
    if (!config.GmailUser || !config.GmailAppPassword) {
        const error = new Error('GMAIL_USER and GMAIL_APP_PASSWORD must be configured to send invitations.');
        error.code = 'INVITATION_NOT_CONFIGURED';
        throw error;
    }
    getPublicBaseUrl();
}

async function sendInvitationEmail(invitation, token) {
    const language = INVITATION_COPY[invitation.language] ? invitation.language : 'IT';
    const copy = INVITATION_COPY[language];
    const adminName = safeHeader(
        [invitation.adminName, invitation.adminSurname].filter(Boolean).join(' ')
        || invitation.adminEmail
    );
    const safeCompany = escapeHtml(invitation.companyName);
    const safeAdmin = escapeHtml(adminName);
    const safeAdminEmail = escapeHtml(invitation.adminEmail);
    const greetingName = invitation.name || invitation.email;
    const safeGreetingName = escapeHtml(greetingName);
    const acceptUrl = `${getPublicBaseUrl()}/invitation/accept/${encodeURIComponent(token)}`;

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: config.GmailUser,
            pass: config.GmailAppPassword
        }
    });
    await transporter.sendMail({
        from: {
            name: safeHeader(invitation.companyName),
            address: config.GmailUser
        },
        to: invitation.email,
        subject: safeHeader(copy.subject(adminName, invitation.companyName)),
        text: [
            `${copy.greeting} ${greetingName},`,
            '',
            copy.invitedByText(adminName, invitation.adminEmail, invitation.companyName),
            '',
            copy.instruction,
            acceptUrl,
            '',
            copy.expiry,
            copy.ignore,
            '',
            copy.signoff,
            copy.team(invitation.companyName)
        ].join('\n'),
        html: `<!doctype html>
<html lang="${language}">
<body style="margin:0;padding:32px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#243447">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #e2e8f0;border-radius:12px">
      <tr><td style="padding:32px">
        <p style="font-size:16px">${copy.greeting} ${safeGreetingName},</p>
        <p style="font-size:15px;line-height:1.6">${copy.invitedBy(safeAdmin, safeAdminEmail, safeCompany)}</p>
        <p style="font-size:15px;line-height:1.6">${copy.instruction}</p>
        <p style="margin:28px 0;text-align:center">
          <a href="${escapeHtml(acceptUrl)}" style="display:inline-block;padding:13px 24px;border-radius:6px;background:#1763a1;color:#fff;text-decoration:none;font-weight:600">${copy.accept}</a>
        </p>
        <p style="font-size:13px;line-height:1.6;color:#5b6573">${copy.expiry}</p>
        <p style="font-size:13px;line-height:1.6;color:#5b6573">${copy.ignore}</p>
        <p style="font-size:14px;margin:24px 0 0">${copy.signoff}<br><strong>${copy.team(safeCompany)}</strong></p>
      </td></tr>
    </table>
  </td></tr></table>
</body>
</html>`
    });
}

async function createInvitation(invitation) {
    const token = crypto.randomBytes(32).toString('hex');
    const key = invitationKey(token);
    const payload = {
        IDAccount: invitation.IDAccount,
        IDPersona: invitation.IDPersona,
        IDContratto: invitation.IDContratto,
        IDAttore: invitation.IDAttore,
        email: invitation.email,
        name: invitation.name,
        companyName: invitation.companyName,
        adminName: invitation.adminName,
        adminSurname: invitation.adminSurname,
        adminEmail: invitation.adminEmail,
        language: invitation.language
    };

    const stored = await redisClient.set(key, JSON.stringify(payload), {
        EX: INVITATION_TTL_SECONDS,
        NX: true
    });
    if (!stored) {
        throw new Error('Unable to store a unique collaborator invitation token.');
    }
    try {
        await sendInvitationEmail(invitation, token);
    } catch (error) {
        await redisClient.del(key);
        throw error;
    }
    try {
        const indexKey = accountInvitationKey(invitation.IDAccount);
        const previousKey = await redisClient.get(indexKey);
        const updateIndex = redisClient.multi();
        updateIndex.set(indexKey, key, { EX: INVITATION_TTL_SECONDS });
        if (previousKey && previousKey !== key) {
            updateIndex.del(previousKey);
        }
        await updateIndex.exec();
    } catch (error) {
        console.error('[Collaborator Invitation Index Error]', error);
    }
    return { expiresIn: INVITATION_TTL_SECONDS };
}

async function getInvitation(token) {
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/i.test(token)) {
        return null;
    }
    const value = await redisClient.get(invitationKey(token));
    if (!value) {
        return null;
    }
    const invitation = JSON.parse(value);
    if (!Number.isSafeInteger(invitation.IDAccount)
        || !Number.isSafeInteger(invitation.IDPersona)
        || !Number.isSafeInteger(invitation.IDContratto)
        || !Number.isSafeInteger(invitation.IDAttore)
        || typeof invitation.email !== 'string') {
        throw new Error('The stored collaborator invitation is incomplete.');
    }
    return invitation;
}

async function acquireInvitationLock(token) {
    const lockToken = crypto.randomBytes(16).toString('hex');
    const acquired = await redisClient.set(lockKey(token), lockToken, {
        EX: 300,
        NX: true
    });
    return acquired ? lockToken : null;
}

async function releaseInvitationLock(token, lockToken) {
    if (!lockToken) {
        return;
    }
    await redisClient.eval(
        'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end',
        { keys: [lockKey(token)], arguments: [lockToken] }
    );
}

async function consumeInvitation(token, invitation) {
    await redisClient.del(invitationKey(token));
    if (invitation && invitation.IDAccount) {
        await redisClient.eval(
            'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end',
            {
                keys: [accountInvitationKey(invitation.IDAccount)],
                arguments: [invitationKey(token)]
            }
        );
    }
}

module.exports = {
    INVITATION_TTL_SECONDS,
    assertInvitationDeliveryConfigured,
    validateInvitationPassword,
    createInvitation,
    getInvitation,
    acquireInvitationLock,
    releaseInvitationLock,
    consumeInvitation
};
