const nodemailer = require('nodemailer');
const config = require('./config');

const EMAIL_COPY = {
    IT: {
        subject: 'Conferma la tua e-mail per attivare l’account',
        greeting: 'Ciao',
        instruction: 'Usa il codice qui sotto per verificare il tuo indirizzo e-mail e attivare lo spazio di lavoro di',
        expiry: 'Il codice scade tra 15 minuti.',
        ignore: 'Se non hai richiesto questa registrazione, puoi ignorare questa e-mail.',
        signoff: 'Il team DC Group'
    },
    GB: {
        subject: 'Verify your e-mail to activate your account',
        greeting: 'Hello',
        instruction: 'Use the code below to verify your e-mail address and activate the workspace for',
        expiry: 'This code expires in 15 minutes.',
        ignore: 'If you did not request this registration, you can ignore this e-mail.',
        signoff: 'The DC Group team'
    },
    ES: {
        subject: 'Confirma tu correo para activar la cuenta',
        greeting: 'Hola',
        instruction: 'Usa el código siguiente para verificar tu correo y activar el espacio de trabajo de',
        expiry: 'El código caduca en 15 minutos.',
        ignore: 'Si no has solicitado este registro, puedes ignorar este correo.',
        signoff: 'El equipo de DC Group'
    },
    CN: {
        subject: '验证电子邮箱以激活账户',
        greeting: '您好',
        instruction: '请使用以下验证码验证电子邮箱并激活此工作空间：',
        expiry: '验证码将在 15 分钟后失效。',
        ignore: '如果您没有申请注册，请忽略此邮件。',
        signoff: 'DC Group 团队'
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

async function sendRegistrationOtp({ email, code, organization, language }) {
    if (!config.GmailUser || !config.GmailAppPassword) {
        throw new Error('GMAIL_USER and GMAIL_APP_PASSWORD must be configured to send registration e-mail.');
    }

    const copy = EMAIL_COPY[language] || EMAIL_COPY.IT;
    const safeOrganization = escapeHtml(organization);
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
        from: `DC Group <${config.GmailUser}>`,
        to: email,
        subject: copy.subject,
        text: [
            `${copy.greeting},`,
            '',
            `${copy.instruction} ${organization}.`,
            '',
            code,
            '',
            copy.expiry,
            copy.ignore,
            '',
            copy.signoff
        ].join('\n'),
        html: `<!doctype html>
<html lang="${language}">
<body style="margin:0;padding:32px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#243447">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border:1px solid #e2e8f0;border-radius:12px">
        <tr><td style="padding:32px">
          <h1 style="font-size:22px;margin:20px 0 12px">${copy.greeting},</h1>
          <p style="font-size:15px;line-height:1.6">${copy.instruction} <strong>${safeOrganization}</strong>.</p>
          <div style="margin:24px 0;padding:18px;text-align:center;background:#f1f6fb;border-radius:8px;font-size:32px;font-weight:700;letter-spacing:8px;color:#135896">${code}</div>
          <p style="font-size:13px;color:#5b6573">${copy.expiry}</p>
          <p style="font-size:13px;color:#5b6573">${copy.ignore}</p>
          <p style="font-size:14px;margin:24px 0 0">${copy.signoff}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
    });
}

module.exports = { sendRegistrationOtp };
