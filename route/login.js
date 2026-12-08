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
const redisClient = require('../utils/redis-client');
const { sendRegistrationOtp } = require('../utils/registration-email');
const {
    OTP_SEND_COOLDOWN_SECONDS,
    OTP_TTL_SECONDS,
    consumeOtp,
    generateOtp,
    hashOtp,
    normalizeEmail,
    otpKey,
    otpSendKey,
    releaseOtp
} = require('../utils/registration-otp');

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
        DUPLICATE_EMAIL: 'Questa e-mail è già associata a un account di questa azienda.',
        DUPLICATE_ORGANIZATION: 'Esiste già un’organizzazione con questa denominazione.',
        DUPLICATE_VAT: 'Esiste già un’organizzazione con questa denominazione e questa Partita IVA.',
        EMAIL_IDENTITY_AMBIGUOUS: 'Questa e-mail è collegata a più profili. Contatta il supporto per completare la registrazione.',
        OTP_RESEND_WAIT: 'Attendi un minuto prima di richiedere un nuovo codice.',
        OTP_SENT: 'Abbiamo inviato un codice di verifica al tuo indirizzo e-mail.',
        OTP_SEND_FAILED: 'Non è stato possibile inviare il codice. Riprova tra qualche istante.',
        OTP_INVALID: 'Il codice inserito non è corretto.',
        OTP_EXPIRED: 'Il codice è scaduto. Richiedine uno nuovo.',
        OTP_LOCKED: 'Hai superato il numero massimo di tentativi. Richiedi un nuovo codice.',
        OTP_PROCESSING: 'La verifica è già in corso. Attendi qualche istante.',
        REGISTRATION_BUSY: 'La registrazione è temporaneamente occupata. Riprova tra qualche istante.',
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
        DUPLICATE_EMAIL: 'This e-mail address is already linked to an account in this organization.',
        DUPLICATE_ORGANIZATION: 'An organization with this name already exists.',
        DUPLICATE_VAT: 'An organization with this name and VAT number already exists.',
        EMAIL_IDENTITY_AMBIGUOUS: 'This e-mail address is linked to multiple profiles. Contact support to complete registration.',
        OTP_RESEND_WAIT: 'Please wait one minute before requesting another code.',
        OTP_SENT: 'A verification code has been sent to your e-mail address.',
        OTP_SEND_FAILED: 'The verification code could not be sent. Please try again in a moment.',
        OTP_INVALID: 'The code you entered is incorrect.',
        OTP_EXPIRED: 'The code has expired. Request a new one.',
        OTP_LOCKED: 'You have reached the maximum number of attempts. Request a new code.',
        OTP_PROCESSING: 'Verification is already in progress. Please wait a moment.',
        REGISTRATION_BUSY: 'Registration is temporarily busy. Please try again in a moment.',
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
        DUPLICATE_EMAIL: 'Esta dirección de correo ya está asociada a una cuenta de esta organización.',
        DUPLICATE_ORGANIZATION: 'Ya existe una organización con este nombre.',
        DUPLICATE_VAT: 'Ya existe una organización con este nombre y número de IVA.',
        EMAIL_IDENTITY_AMBIGUOUS: 'Este correo está vinculado a varios perfiles. Contacta con soporte para completar el registro.',
        OTP_RESEND_WAIT: 'Espera un minuto antes de solicitar otro código.',
        OTP_SENT: 'Hemos enviado un código de verificación a tu correo.',
        OTP_SEND_FAILED: 'No se pudo enviar el código. Inténtalo de nuevo en un momento.',
        OTP_INVALID: 'El código introducido no es correcto.',
        OTP_EXPIRED: 'El código ha caducado. Solicita uno nuevo.',
        OTP_LOCKED: 'Has alcanzado el número máximo de intentos. Solicita un código nuevo.',
        OTP_PROCESSING: 'La verificación ya está en curso. Espera un momento.',
        REGISTRATION_BUSY: 'El registro está ocupado temporalmente. Inténtalo de nuevo en un momento.',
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
        DUPLICATE_EMAIL: '此电子邮箱已关联到该组织的账户。',
        DUPLICATE_ORGANIZATION: '此组织名称已存在。',
        DUPLICATE_VAT: '此组织名称和增值税号已存在。',
        EMAIL_IDENTITY_AMBIGUOUS: '此电子邮箱关联了多个个人资料。请联系支持团队完成注册。',
        OTP_RESEND_WAIT: '请等待一分钟后再申请新的验证码。',
        OTP_SENT: '验证码已发送至您的电子邮箱。',
        OTP_SEND_FAILED: '无法发送验证码，请稍后重试。',
        OTP_INVALID: '您输入的验证码不正确。',
        OTP_EXPIRED: '验证码已过期，请重新申请。',
        OTP_LOCKED: '您已达到最大尝试次数，请申请新的验证码。',
        OTP_PROCESSING: '正在验证中，请稍候。',
        REGISTRATION_BUSY: '注册服务暂时繁忙，请稍后重试。',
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
login.post('/register/init', async (req, res) => {
    const languageContext = getRegisterLanguage(req.body && req.body.LanguageContext);
    if (req.session.user) {
        return res.status(409).json({
            code: 'AUTHENTICATED',
            message: REGISTER_MESSAGES[languageContext].AUTHENTICATED
        });
    }

    const email = normalizeEmail(req.body && req.body.Email);
    const stageKey = otpKey(email);
    const sendKey = otpSendKey(email);
    let sendLockAcquired = false;
    try {
        const registration = new modelRegister(req.body);
        const prepared = await registerCrud.prepareRegistration(registration);
        const sendLock = await redisClient.set(sendKey, '1', {
            EX: OTP_SEND_COOLDOWN_SECONDS,
            NX: true
        });
        if (!sendLock) {
            return res.status(429).json({
                code: 'OTP_RESEND_WAIT',
                message: REGISTER_MESSAGES[languageContext].OTP_RESEND_WAIT
            });
        }
        sendLockAcquired = true;

        const code = generateOtp();
        const stagedRegistration = {
            ...prepared,
            LanguageContext: languageContext,
            otpHash: hashOtp(email, code),
            attempts: 0,
            status: 'pending'
        };
        await redisClient.set(stageKey, JSON.stringify(stagedRegistration), {
            EX: OTP_TTL_SECONDS
        });
        await sendRegistrationOtp({
            email,
            code,
            organization: prepared.Denominazione,
            language: languageContext
        });

        res.status(202).json({
            status: 'PENDING_EMAIL_VERIFICATION',
            email,
            message: REGISTER_MESSAGES[languageContext].OTP_SENT
        });
    } catch (error) {
        if (sendLockAcquired) {
            try {
                await redisClient.del(stageKey, sendKey);
            } catch (cleanupError) {
                console.error('[Registration OTP Cleanup Error]', cleanupError);
            }
        }
        if (error.statusCode === 500 || !error.statusCode) {
            console.error('[Registration OTP Init Error]', error);
        }
        const code = error.publicCode || 'OTP_SEND_FAILED';
        const status = error.statusCode || 503;
        res.status(status).json({
            code,
            message: getRegisterErrorMessage({ publicCode: code }, languageContext)
        });
    }
});

login.post('/register/verify', async (req, res) => {
    const languageContext = getRegisterLanguage(req.body && req.body.LanguageContext);
    if (req.session.user) {
        return res.status(409).json({
            code: 'AUTHENTICATED',
            message: REGISTER_MESSAGES[languageContext].AUTHENTICATED
        });
    }

    const email = normalizeEmail(req.body && req.body.Email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) {
        return res.status(400).json({
            code: 'INVALID_EMAIL',
            message: REGISTER_MESSAGES[languageContext].INVALID_EMAIL
        });
    }
    let registrationCommitted = false;
    try {
        const verification = await consumeOtp(
            redisClient,
            email,
            req.body && req.body.CodiceOTP
        );
        if (verification.status !== 'OK') {
            const errors = {
                EXPIRED: ['OTP_EXPIRED', 410],
                INVALID: ['OTP_INVALID', 400],
                LOCKED: ['OTP_LOCKED', 429],
                PROCESSING: ['OTP_PROCESSING', 409]
            };
            const [code, status] = errors[verification.status] || ['OTP_EXPIRED', 410];
            return res.status(status).json({
                code,
                message: REGISTER_MESSAGES[languageContext][code]
            });
        }

        const staged = verification.registration;
        if (normalizeEmail(staged.Email) !== email
            || !staged.PasswordHash
            || !staged.Denominazione) {
            throw new Error('The staged registration data is incomplete or inconsistent.');
        }

        const result = await registerCrud.registerPrepared(staged);
        registrationCommitted = true;
        await redisClient.del(otpKey(email), otpSendKey(email));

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
            CompanyName: staged.Denominazione,
            ActivePassword: 1,
            IsPublic: result.IsPublicAccount,
            IsVisible: result.IsVisible,
            LanguageContext: staged.LanguageContext || languageContext,
            OffsetRows: config.OffsetRows,
            NextRows: config.NextRows
        };
        await new Promise((resolve, reject) => {
            req.session.save((error) => error ? reject(error) : resolve());
        });
        res.status(200).json({ status: 'OK', redirect: '/dashboard' });
    } catch (error) {
        if (registrationCommitted) {
            console.error('[Registration Session Save Error]', error);
            return res.status(500).json({
                code: 'SESSION_SAVE_FAILED',
                message: REGISTER_MESSAGES[languageContext].SESSION_SAVE_FAILED
            });
        }

        const status = error.statusCode || 500;
        if (status < 500) {
            try {
                await redisClient.del(otpKey(email), otpSendKey(email));
            } catch (cleanupError) {
                console.error('[Registration OTP Cleanup Error]', cleanupError);
            }
        } else {
            try {
                await releaseOtp(redisClient, email);
            } catch (releaseError) {
                console.error('[Registration OTP Release Error]', releaseError);
            }
        }
        if (status === 500) {
            console.error('[Registration Verify Error]', error);
        }
        const code = error.publicCode || 'REGISTRATION_FAILED';
        res.status(status).json({
            code,
            message: getRegisterErrorMessage({ publicCode: code }, languageContext)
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