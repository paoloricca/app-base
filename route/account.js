const express = require('express');
const account = express.Router();
const path = require('path');
var response = require('../model/response');
const sessionUtil = require('../utils/session');
const loginCrud = require('../crud/login');
const linkedAccountsCrud = require('../crud/linked-accounts');

function localizedMessage(language, italian, english, spanish, chinese) {
    return {
        IT: italian,
        GB: english,
        ES: spanish,
        CN: chinese
    }[language] || english;
}

// Define routes

account.get('/linked-accounts-script', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../controller/linked-accounts.js'));
});

account.get('/account', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.render('account', { user: req.session.user });
    }
});

account.get('/account/linked', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }
    try {
        const accounts = await linkedAccountsCrud.getLinkedAccounts(req.session.user.IdAccount);
        res.status(200).json(new response('OK', accounts, null));
    } catch (error) {
        console.error('[Linked Accounts Fetch Error]', error);
        res.status(500).json(new response('ERR', null, {
            message: localizedMessage(
                req.session.user.LanguageContext,
                'Impossibile caricare gli account collegati.',
                'Linked accounts could not be loaded.',
                'No se pudieron cargar las cuentas vinculadas.',
                '无法加载关联账户。'
            )
        }));
    }
});

account.post('/account/linked', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }

    const languageContext = req.session.user.LanguageContext;
    const username = typeof req.body.Username === 'string' ? req.body.Username.trim() : '';
    const password = typeof req.body.Password === 'string' ? req.body.Password : '';
    if (!username || !password || username.length > 150) {
        return res.status(400).json(new response('ERR', null, {
            code: 'INVALID_CREDENTIALS',
            message: localizedMessage(
                languageContext,
                'Inserisci username e password validi.',
                'Enter a valid username and password.',
                'Introduce un usuario y una contraseña válidos.',
                '请输入有效的用户名和密码。'
            )
        }));
    }

    let targetUser;
    try {
        targetUser = JSON.parse(await loginCrud.login({
            LanguageContext: languageContext,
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
        const isAuthenticationFailure = failure
            && ['AuthenticationError', 'login'].includes(failure.name);
        if (!isAuthenticationFailure) {
            console.error('[Linked Account Credential Verification Error]', error);
            return res.status(503).json(new response('ERR', null, {
                code: 'CREDENTIAL_VERIFICATION_FAILED',
                message: localizedMessage(
                    languageContext,
                    'Il servizio di verifica non è disponibile. Riprova più tardi.',
                    'Credential verification is unavailable. Please try again later.',
                    'El servicio de verificación no está disponible. Inténtalo más tarde.',
                    '凭据验证服务暂不可用，请稍后重试。'
                )
            }));
        }
        return res.status(401).json(new response('ERR', null, {
            code: 'INVALID_CREDENTIALS',
            message: localizedMessage(
                languageContext,
                'Le credenziali inserite non sono valide.',
                'The supplied credentials are not valid.',
                'Las credenciales no son válidas.',
                '输入的凭据无效。'
            )
        }));
    }

    if (targetUser.IdAccount === req.session.user.IdAccount) {
        return res.status(409).json(new response('ERR', null, {
            code: 'ACCOUNT_ALREADY_LINKED',
            message: localizedMessage(
                languageContext,
                'Account già collegato',
                'Account already linked',
                'La cuenta ya está vinculada',
                '账户已关联'
            )
        }));
    }

    try {
        await linkedAccountsCrud.linkAccount(
            req.session.user.IdAccount,
            targetUser.IdAccount
        );
        req.session.user = await loginCrud.getAccountSession(
            targetUser.IdAccount,
            languageContext
        );
        await new Promise((resolve, reject) => {
            req.session.save((error) => error ? reject(error) : resolve());
        });
        res.status(200).json(new response('OK', { redirect: '/dashboard' }, null));
    } catch (error) {
        console.error('[Linked Account Error]', error);
        const status = error.code === 'ACCOUNT_NOT_FOUND'
            ? 404
            : ['INVALID_ACCOUNT', 'SAME_ACCOUNT'].includes(error.code) ? 400 : 500;
        res.status(status).json(new response('ERR', null, {
            code: error.code || 'LINK_ACCOUNT_FAILED',
            message: localizedMessage(
                languageContext,
                'Non è stato possibile collegare questo account. Verifica le credenziali e riprova.',
                'This account could not be linked. Check the credentials and try again.',
                'No se pudo vincular esta cuenta. Comprueba las credenciales e inténtalo de nuevo.',
                '无法关联此账户。请检查凭据后重试。'
            )
        }));
    }
});

account.post('/account/linked/switch', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }

    const languageContext = req.session.user.LanguageContext;
    try {
        await linkedAccountsCrud.switchAccount(
            req.session.user.IdAccount,
            req.body.IDAccount
        );
        req.session.user = await loginCrud.getAccountSession(
            req.body.IDAccount,
            languageContext
        );
        await new Promise((resolve, reject) => {
            req.session.save((error) => error ? reject(error) : resolve());
        });
        res.status(200).json(new response('OK', { redirect: '/dashboard' }, null));
    } catch (error) {
        console.error('[Linked Account Switch Error]', error);
        const status = error.code === 'ACCOUNT_NOT_LINKED'
            ? 403
            : error.code === 'INVALID_ACCOUNT' ? 400 : 500;
        res.status(status).json(new response('ERR', null, {
            code: error.code || 'SWITCH_ACCOUNT_FAILED',
            message: localizedMessage(
                languageContext,
                'Non è stato possibile cambiare account. Riprova.',
                'The account could not be changed. Please try again.',
                'No se pudo cambiar de cuenta. Inténtalo de nuevo.',
                '无法切换账户，请重试。'
            )
        }));
    }
});

module.exports = account;