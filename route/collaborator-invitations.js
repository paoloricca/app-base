const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const config = require('../utils/config');
const crud = require('../crud/persone');
const loginCrud = require('../crud/login');
const invitations = require('../utils/collaborator-invitations');

const router = express.Router();
const LANGUAGES = ['IT', 'GB', 'ES', 'CN'];
const ACCEPT_MESSAGES = {
    IT: {
        INVALID_INVITATION: 'Questo invito non è valido, è scaduto o è già stato utilizzato.',
        INVITATION_PROCESSING: 'L’invito è già in fase di accettazione. Riprova tra qualche istante.',
        INVALID_PASSWORD: 'La password deve contenere al massimo 72 byte.',
        INVALID_PASSWORD_LENGTH: 'La password deve contenere almeno 10 caratteri.',
        INVALID_PASSWORD_CASE: 'La password deve contenere una lettera maiuscola e una minuscola.',
        INVALID_PASSWORD_NUMBER_SYMBOL: 'La password deve contenere un numero o uno dei simboli @ # $ %.',
        PASSWORD_MISMATCH: 'Le password non coincidono.',
        INVALID_CREDENTIALS: 'Username o password non validi per l’account associato all’invito.',
        SESSION_SAVE_FAILED: 'Account attivato, ma non è stato possibile avviare la sessione. Riprova ad accedere.',
        ACCEPT_FAILED: 'Non è stato possibile attivare l’account. Riprova più tardi.'
    },
    GB: {
        INVALID_INVITATION: 'This invitation is invalid, has expired, or has already been used.',
        INVITATION_PROCESSING: 'This invitation is already being accepted. Please try again shortly.',
        INVALID_PASSWORD: 'The password must not exceed 72 bytes.',
        INVALID_PASSWORD_LENGTH: 'The password must contain at least 10 characters.',
        INVALID_PASSWORD_CASE: 'The password must contain an uppercase and a lowercase letter.',
        INVALID_PASSWORD_NUMBER_SYMBOL: 'The password must contain a number or one of these symbols: @ # $ %.',
        PASSWORD_MISMATCH: 'The passwords do not match.',
        INVALID_CREDENTIALS: 'The username or password is not valid for the account associated with this invitation.',
        SESSION_SAVE_FAILED: 'Your account is active, but your session could not be started. Please try signing in again.',
        ACCEPT_FAILED: 'The account could not be activated. Please try again later.'
    },
    ES: {
        INVALID_INVITATION: 'Esta invitación no es válida, ha caducado o ya se ha utilizado.',
        INVITATION_PROCESSING: 'La invitación ya se está aceptando. Inténtalo de nuevo en unos instantes.',
        INVALID_PASSWORD: 'La contraseña no debe superar los 72 bytes.',
        INVALID_PASSWORD_LENGTH: 'La contraseña debe tener al menos 10 caracteres.',
        INVALID_PASSWORD_CASE: 'La contraseña debe incluir una letra mayúscula y una minúscula.',
        INVALID_PASSWORD_NUMBER_SYMBOL: 'La contraseña debe incluir un número o uno de estos símbolos: @ # $ %.',
        PASSWORD_MISMATCH: 'Las contraseñas no coinciden.',
        INVALID_CREDENTIALS: 'El usuario o la contraseña no son válidos para la cuenta asociada a esta invitación.',
        SESSION_SAVE_FAILED: 'La cuenta está activa, pero no se pudo iniciar la sesión. Intenta iniciar sesión de nuevo.',
        ACCEPT_FAILED: 'No se pudo activar la cuenta. Inténtalo de nuevo más tarde.'
    },
    CN: {
        INVALID_INVITATION: '此邀请无效、已过期或已使用。',
        INVITATION_PROCESSING: '此邀请正在处理中，请稍后重试。',
        INVALID_PASSWORD: '密码长度不能超过 72 字节。',
        INVALID_PASSWORD_LENGTH: '密码至少需要 10 个字符。',
        INVALID_PASSWORD_CASE: '密码必须包含一个大写字母和一个小写字母。',
        INVALID_PASSWORD_NUMBER_SYMBOL: '密码必须包含数字或以下符号之一：@ # $ %。',
        PASSWORD_MISMATCH: '两次输入的密码不一致。',
        INVALID_CREDENTIALS: '此邀请关联账户的用户名或密码无效。',
        SESSION_SAVE_FAILED: '账户已激活，但无法启动会话。请重新尝试登录。',
        ACCEPT_FAILED: '无法激活账户，请稍后重试。'
    }
};

function getLanguage(value) {
    if (LANGUAGES.includes(value)) {
        return value;
    }
    return LANGUAGES.includes(config.LanguageContext) ? config.LanguageContext : 'IT';
}

function setInvitationHeaders(res) {
    res.set('Cache-Control', 'no-store');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('X-Robots-Tag', 'noindex, nofollow');
    res.set('X-Content-Type-Options', 'nosniff');
}

function renderAcceptance(res, language, invitation, errorCode, status) {
    setInvitationHeaders(res);
    res.status(status).render('collaborator-invitation', {
        language,
        invitation,
        error: errorCode ? ACCEPT_MESSAGES[language][errorCode] : null,
        hasExistingAccount: Boolean(invitation && invitation.hasExistingAccount),
        invalid: !invitation
    });
}

async function loadInvitation(token) {
    const invitation = await invitations.getInvitation(token);
    if (invitation) {
        invitation.hasExistingAccount = await crud.HasPublicAccountForEmail(invitation.email);
    }
    return invitation;
}

router.get('/collaborator-invitation-script', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../controls/ux/control.ux.collaborator-invite.js'));
});

router.get('/invitation/accept/:token', async (req, res) => {
    const language = getLanguage(config.LanguageContext);
    try {
        const invitation = await loadInvitation(req.params.token);
        if (!invitation) {
            return renderAcceptance(res, language, null, 'INVALID_INVITATION', 410);
        }
        return renderAcceptance(
            res,
            getLanguage(invitation.language),
            invitation,
            null,
            200
        );
    } catch (error) {
        console.error('[Collaborator Invitation Lookup Error]', error);
        return renderAcceptance(res, language, null, 'ACCEPT_FAILED', 500);
    }
});

router.post('/invitation/accept/:token', async (req, res) => {
    const token = req.params.token;
    const language = getLanguage(config.LanguageContext);
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/i.test(token)) {
        return renderAcceptance(res, language, null, 'INVALID_INVITATION', 410);
    }

    let lockToken;
    let invitation;
    let activated = false;
    try {
        lockToken = await invitations.acquireInvitationLock(token);
        if (!lockToken) {
            invitation = await loadInvitation(token);
            return renderAcceptance(
                res,
                getLanguage(invitation && invitation.language),
                invitation,
                invitation ? 'INVITATION_PROCESSING' : 'INVALID_INVITATION',
                invitation ? 409 : 410
            );
        }
        invitation = await loadInvitation(token);
        if (!invitation) {
            return renderAcceptance(res, language, null, 'INVALID_INVITATION', 410);
        }

        const invitedLanguage = getLanguage(invitation.language);
        let user;
        if (invitation.hasExistingAccount) {
            const username = typeof req.body.Username === 'string'
                ? req.body.Username.trim().toLowerCase()
                : '';
            const password = typeof req.body.Password === 'string' ? req.body.Password : '';
            if (username !== invitation.email.trim().toLowerCase() || !password) {
                return renderAcceptance(
                    res,
                    invitedLanguage,
                    invitation,
                    'INVALID_CREDENTIALS',
                    401
                );
            }

            let existingUser;
            try {
                existingUser = JSON.parse(await loginCrud.login({
                    LanguageContext: invitedLanguage,
                    Userid: username,
                    Password: password
                }));
            } catch (error) {
                let failure = null;
                if (typeof error === 'string') {
                    try {
                        failure = JSON.parse(error);
                    } catch (parseError) {
                        failure = null;
                    }
                }
                if (failure && ['AuthenticationError', 'login'].includes(failure.name)) {
                    return renderAcceptance(
                        res,
                        invitedLanguage,
                        invitation,
                        'INVALID_CREDENTIALS',
                        401
                    );
                }
                throw error;
            }
            if (!Number.isSafeInteger(existingUser.IdAccount) || existingUser.IdAccount <= 0) {
                throw new Error('The authenticated invitation account could not be resolved.');
            }
            user = await crud.ActivateCollaboratorInvitation(
                invitation,
                null,
                existingUser.IdAccount
            );
        } else {
            const password = req.body.NewPassword;
            const confirmation = req.body.ConfirmPassword;
            const passwordError = invitations.validateInvitationPassword(password, confirmation);
            if (passwordError) {
                return renderAcceptance(
                    res,
                    invitedLanguage,
                    invitation,
                    passwordError,
                    400
                );
            }

            const passwordHash = await bcrypt.hash(password, 12);
            user = await crud.ActivateCollaboratorInvitation(invitation, passwordHash);
        }
        activated = true;
        try {
            await invitations.consumeInvitation(token, invitation);
        } catch (error) {
            console.error('[Collaborator Invitation Token Cleanup Error]', error);
        }

        await new Promise((resolve, reject) => {
            req.session.regenerate((error) => error ? reject(error) : resolve());
        });
        req.session.user = {
            IdAccount: user.IDAccount,
            IdAttore: user.IDAttore,
            IdContratto: user.IDContratto,
            IDProfiloUtenteDefault: user.IDProfiloUtenteDefault || null,
            ProfiloUtenteDefault: invitedLanguage === 'GB'
                ? user.ProfileText_GB || null
                : user.ProfileText_IT || null,
            IdGruppoOperativoDefault: user.IDGruppoOperativoDefault || null,
            GruppoOperativoDefault: invitedLanguage === 'GB'
                ? user.GroupText_GB || null
                : user.GroupText_IT || null,
            Nome: user.Nome || '',
            Cognome: user.Cognome || '',
            Email: user.Email,
            CompanyName: user.CompanyName || '',
            ActivePassword: 1,
            IsPublic: true,
            IsVisible: true,
            LanguageContext: invitedLanguage,
            OffsetRows: config.OffsetRows,
            NextRows: config.NextRows
        };
        req.session.collaboratorWelcome = {
            companyName: user.CompanyName,
            hasDefaultProfile: Boolean(user.IDProfiloUtenteDefault)
        };
        await new Promise((resolve, reject) => {
            req.session.save((error) => error ? reject(error) : resolve());
        });
        res.redirect(303, '/dashboard');
    } catch (error) {
        if (activated) {
            return renderAcceptance(
                res,
                getLanguage(invitation && invitation.language),
                null,
                'SESSION_SAVE_FAILED',
                500
            );
        }
        if (error.code === 'INVALID_INVITATION') {
            return renderAcceptance(
                res,
                getLanguage(invitation && invitation.language),
                null,
                'INVALID_INVITATION',
                410
            );
        }
        if (error.code === 'INVALID_PASSWORD'
            || error.code === 'INVALID_PASSWORD_LENGTH'
            || error.code === 'INVALID_PASSWORD_CASE'
            || error.code === 'INVALID_PASSWORD_NUMBER_SYMBOL'
            || error.code === 'PASSWORD_MISMATCH'
            || error.code === 'INVALID_CREDENTIALS') {
            return renderAcceptance(
                res,
                getLanguage(invitation && invitation.language),
                invitation,
                error.code,
                error.code === 'INVALID_CREDENTIALS' ? 401 : 400
            );
        }
        console.error('[Collaborator Invitation Acceptance Error]', error);
        return renderAcceptance(
            res,
            getLanguage(invitation && invitation.language),
            invitation,
            error.code === 'SESSION_SAVE_FAILED' ? error.code : 'ACCEPT_FAILED',
            500
        );
    } finally {
        try {
            await invitations.releaseInvitationLock(token, lockToken);
        } catch (error) {
            console.error('[Collaborator Invitation Lock Cleanup Error]', error);
        }
    }
});

module.exports = router;
