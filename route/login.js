const express = require('express');
const config = require('../utils/config')
const login = express.Router();
const bodyParser = require('body-parser');
const soap = require('soap');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const sessionUtil = require('../utils/session')
const session = require('express-session');
var modelResponse = require('../model/response');
var modelLogin = require('../model/login');
const crud = require('../crud/login');
const registerCrud = require('../crud/register');
const modelRegister = require('../model/register');

const REGISTER_LANGUAGES = ['IT', 'GB', 'ES', 'CN'];
const REGISTER_MESSAGES = {
    IT: {
        AUTHENTICATED: 'Hai già effettuato l’accesso.',
        INVALID_PERSON_FIELDS: 'Inserisci nome e cognome (massimo 50 caratteri).',
        INVALID_EMAIL: 'Inserisci un indirizzo e-mail valido.',
        INVALID_PASSWORD: 'La password deve contenere almeno 8 caratteri e non superare 72 byte.',
        INVALID_ORGANIZATION: 'Inserisci la denominazione dell’azienda (massimo 100 caratteri).',
        INVALID_VAT: 'La Partita IVA non può superare 23 caratteri.',
        INVALID_TEAM_SIZE: 'Seleziona una dimensione del team valida.',
        PRIVACY_REQUIRED: 'Per registrarti devi accettare i Termini di Servizio e l’informativa Privacy.',
        DUPLICATE_EMAIL: 'Questa e-mail è già registrata.',
        DUPLICATE_ORGANIZATION: 'Esiste già un’organizzazione con questa denominazione.',
        DUPLICATE_VAT: 'Esiste già un’organizzazione con questa denominazione e questa Partita IVA.',
        ACTIVE_CONTRACT_EXISTS: 'Esiste già un contratto attivo per questa e-mail.',
        TRIAL_TYPE_UNAVAILABLE: 'Il tipo di contratto Trial non è configurato correttamente.',
        SESSION_SAVE_FAILED: 'Registrazione completata, ma non è stato possibile avviare la sessione. Riprova ad accedere.',
        REGISTRATION_FAILED: 'Non è stato possibile completare la registrazione. Riprova più tardi.'
    },
    GB: {
        AUTHENTICATED: 'You are already signed in.',
        INVALID_PERSON_FIELDS: 'Enter your first and last name (50 characters maximum).',
        INVALID_EMAIL: 'Enter a valid e-mail address.',
        INVALID_PASSWORD: 'The password must contain at least 8 characters and no more than 72 bytes.',
        INVALID_ORGANIZATION: 'Enter an organization name (100 characters maximum).',
        INVALID_VAT: 'The VAT number cannot exceed 23 characters.',
        INVALID_TEAM_SIZE: 'Select a valid team size.',
        PRIVACY_REQUIRED: 'You must accept the Terms of Service and Privacy Notice to register.',
        DUPLICATE_EMAIL: 'This e-mail address is already registered.',
        DUPLICATE_ORGANIZATION: 'An organization with this name already exists.',
        DUPLICATE_VAT: 'An organization with this name and VAT number already exists.',
        ACTIVE_CONTRACT_EXISTS: 'An active contract already exists for this e-mail address.',
        TRIAL_TYPE_UNAVAILABLE: 'The Trial contract type is not configured correctly.',
        SESSION_SAVE_FAILED: 'Registration completed, but the session could not be started. Please sign in.',
        REGISTRATION_FAILED: 'Registration could not be completed. Please try again later.'
    },
    ES: {
        AUTHENTICATED: 'Ya has iniciado sesión.',
        INVALID_PERSON_FIELDS: 'Introduce tu nombre y apellidos (máximo 50 caracteres).',
        INVALID_EMAIL: 'Introduce una dirección de correo electrónico válida.',
        INVALID_PASSWORD: 'La contraseña debe tener al menos 8 caracteres y no superar los 72 bytes.',
        INVALID_ORGANIZATION: 'Introduce el nombre de la empresa (máximo 100 caracteres).',
        INVALID_VAT: 'El número de identificación fiscal no puede superar los 23 caracteres.',
        INVALID_TEAM_SIZE: 'Selecciona un tamaño de equipo válido.',
        PRIVACY_REQUIRED: 'Debes aceptar los Términos del Servicio y el Aviso de Privacidad para registrarte.',
        DUPLICATE_EMAIL: 'Esta dirección de correo electrónico ya está registrada.',
        DUPLICATE_ORGANIZATION: 'Ya existe una organización con este nombre.',
        DUPLICATE_VAT: 'Ya existe una organización con este nombre y número de IVA.',
        ACTIVE_CONTRACT_EXISTS: 'Ya existe un contrato activo para esta dirección de correo electrónico.',
        TRIAL_TYPE_UNAVAILABLE: 'El tipo de contrato de prueba no está configurado correctamente.',
        SESSION_SAVE_FAILED: 'El registro se completó, pero no se pudo iniciar la sesión. Inicia sesión.',
        REGISTRATION_FAILED: 'No se pudo completar el registro. Inténtalo de nuevo más tarde.'
    },
    CN: {
        AUTHENTICATED: '您已登录。',
        INVALID_PERSON_FIELDS: '请输入姓名（最多 50 个字符）。',
        INVALID_EMAIL: '请输入有效的电子邮箱地址。',
        INVALID_PASSWORD: '密码至少需要 8 个字符，且不能超过 72 字节。',
        INVALID_ORGANIZATION: '请输入公司名称（最多 100 个字符）。',
        INVALID_VAT: '税号不能超过 23 个字符。',
        INVALID_TEAM_SIZE: '请选择有效的团队规模。',
        PRIVACY_REQUIRED: '注册前请接受服务条款和隐私声明。',
        DUPLICATE_EMAIL: '此电子邮箱已注册。',
        DUPLICATE_ORGANIZATION: '此组织名称已存在。',
        DUPLICATE_VAT: '此组织名称和增值税号已存在。',
        ACTIVE_CONTRACT_EXISTS: '此电子邮箱已有有效合同。',
        TRIAL_TYPE_UNAVAILABLE: '试用合同类型配置不正确。',
        SESSION_SAVE_FAILED: '注册已完成，但无法启动会话。请登录。',
        REGISTRATION_FAILED: '无法完成注册，请稍后重试。'
    }
};

function getRegisterLanguage(languageContext) {
    if (REGISTER_LANGUAGES.includes(languageContext)) {
        return languageContext;
    }
    return REGISTER_LANGUAGES.includes(config.LanguageContext) ? config.LanguageContext : 'IT';
}

function getRegisterErrorMessage(error, languageContext) {
    const messages = REGISTER_MESSAGES[languageContext];
    return messages[error.publicCode] || messages.REGISTRATION_FAILED;
}

// Define routes

login.get('/login-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../controller/login.js');
    res.sendFile(filePath);
});
login.get('/validation-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../utils/validation.js');
    res.sendFile(filePath);
});
login.get('/register-script', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../controller/register.js'));
});
login.get('/login', function (req, res) {
    if (req.session.user) {
        res.redirect('/dashboard');
    } else {
        res.status(200).render('login', {
            LanguageContext: getRegisterLanguage(config.LanguageContext),
            error: null,
            //storeduser: req.cookies.storeduser,
        });
    }
});
login.get(['/register', '/register/:LanguageContext'], function (req, res) {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    const languageContext = getRegisterLanguage(
        req.params.LanguageContext || config.LanguageContext
    );
    res.status(200).render('register', {
        LanguageContext: languageContext,
        error: null
    });
});
login.post('/register', async (req, res) => {
    const languageContext = getRegisterLanguage(req.body && req.body.LanguageContext);
    if (req.session.user) {
        return res.status(409).json({
            code: 'AUTHENTICATED',
            message: REGISTER_MESSAGES[languageContext].AUTHENTICATED
        });
    }

    try {
        const registration = new modelRegister(req.body);
        const result = await registerCrud.register(registration);
        req.session.user = {
            IdAccount: result.IDAccount,
            IdAttore: result.IDAttore,
            IdContratto: result.IDContratto,
            IDProfiloUtenteDefault: result.IDProfiloUtente,
            ProfiloUtenteDefault: result.ProfiloUtenteDefault,
            IdGruppoOperativoDefault: result.IDGruppoOperativo,
            GruppoOperativoDefault: result.GruppoOperativoDefault,
            Nome: result.Nome,
            Cognome: result.Cognome,
            Email: result.Email,
            ActivePassword: 1,
            IsPublic: result.IsPublicAccount,
            IsVisible: result.IsVisible,
            LanguageContext: languageContext,
            OffsetRows: config.OffsetRows,
            NextRows: config.NextRows
        };
        req.session.save((error) => {
            if (error) {
                console.error('[Registration Session Save Error]', error);
                return res.status(500).json({
                    code: 'SESSION_SAVE_FAILED',
                    message: REGISTER_MESSAGES[languageContext].SESSION_SAVE_FAILED
                });
            }
            res.status(200).json({ status: 'OK', redirect: '/dashboard' });
        });
    } catch (error) {
        const status = error.statusCode || 500;
        if (status === 500) {
            console.error('[Registration Error]', error);
        }
        res.status(status).json({
            code: error.publicCode || 'REGISTRATION_FAILED',
            message: getRegisterErrorMessage(error, languageContext)
        });
    }
});
login.get('/login/:LanguageContext', function (req, res) {
    res.render('login', {
        LanguageContext: getRegisterLanguage(req.params.LanguageContext),
        error: null,
        //storeduser: req.cookies.storeduser,
    });
});
login.post('/login', (req, res) => {
    if (req.session.user) {
        res.redirect('/dashboard');
    } else {
        res.set('Access-Control-Allow-Origin', '*');
        var myLogin = new modelLogin(
            req.body.LanguageContext,
            req.body.Userid,
            req.body.Password,
        );
        /* Chiama la crud per la gestione del login */
        crud.login(myLogin).then(listOf => {
            var response = JSON.parse(listOf);
            req.session.user = response;
            req.session.save((saveErr) => {
                if (saveErr) {
                    console.error('[Session Save Error]', saveErr);
                }

                if (response.ActivePassword == 0) {
                    res.render('password-edit', {
                        user: req.session.user,
                        LanguageContext: req.body.LanguageContext,
                        error: null
                    });
                } else {
                    /* Ricorda il mio username */
                    //res.cookie('storeduser', req.session.user, {
                    //    maxAge: 90 * 24 * 60 * 60 * 1000, // 90 days
                    //    httpOnly: true
                    //});
                    /* Non ricordare il mio username
                        cookies.set('storeduser', {expires: Date.now()});
                    */

                    res.render('dashboard', {
                        user: req.session.user,
                        LanguageContext: req.body.LanguageContext,
                        error: null
                    });
                }
            });
        }).catch(err => {
            res.render('login', {
                LanguageContext: req.body.LanguageContext,
                error: JSON.parse(err).message
            });
        }).finally(() => {
            //console.log("Code has been executed")
        })
    }
});

module.exports = login;