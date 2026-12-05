const bcrypt = require('bcrypt');
const exception = require('../model/exception');
const sql = require('mssql/msnodesqlv8');
const config = require('../utils/config');
const connection = require('../config.db');

function authenticationError(sender) {
    return JSON.stringify(new exception(sender, 'Credenziali non valide.', 'AuthenticationError', ''));
}

function buildUser(resultData, languageContext) {
    let activeLanguage = config.LanguageContext;
    if (activeLanguage !== languageContext) {
        activeLanguage = languageContext;
    }
    if (resultData.LanguageContext !== undefined) {
        activeLanguage = resultData.LanguageContext;
    }

    return {
        IdAccount: resultData.IDAccount,
        IdAttore: resultData.IDAttore,
        IdContratto: resultData.IDContratto,
        IDProfiloUtenteDefault: resultData.IDProfiloUtenteDefault,
        ProfiloUtenteDefault: resultData.ProfiloUtenteDefault,
        IdGruppoOperativoDefault: resultData.IDGruppoOperativoDefault,
        GruppoOperativoDefault: resultData.GruppoOperativoDefault,
        Nome: resultData.Nome,
        Cognome: resultData.Cognome,
        Email: resultData.Email,
        ActivePassword: resultData.ActivePassword,
        IsPublic: resultData.IsPublicAccount,
        IsVisible: resultData.IsVisible,
        LanguageContext: activeLanguage,
        OffsetRows: config.OffsetRows,
        NextRows: config.NextRows
    };
}

async function loginWithStoredHash(sender, languageContext, userId, password) {
    const lookup = new sql.Request();
    lookup.input('Userid', sql.VarChar(150), userId);
    const accountResult = await lookup.query(`
        SELECT IDAccount, Password
        FROM dbo.TAccount
        WHERE Username = @Userid
    `);
    if (accountResult.recordset.length !== 1) {
        return null;
    }

    const account = accountResult.recordset[0];
    if (typeof account.Password !== 'string' || !/^\$2[aby]\$\d\d\$/.test(account.Password)) {
        return null;
    }
    if (!await bcrypt.compare(password, account.Password)) {
        throw authenticationError(sender);
    }

    const request = new sql.Request();
    request.input('IDAccount', sql.Int, account.IDAccount);
    request.input('LanguageContext', sql.NVarChar(2), languageContext);
    const result = await request.execute('SP_GET_LOGIN_SESSION');
    if (!result.recordset || result.recordset.length !== 1) {
        throw authenticationError(sender);
    }
    return buildUser(result.recordset[0], languageContext);
}

async function loginWithLegacyPassword(sender, languageContext, userId, password) {
    const request = new sql.Request();
    request.input('LanguageContext', sql.NVarChar(2), languageContext);
    request.input('Userid', sql.NVarChar(150), userId);
    request.input('Password', sql.NVarChar(72), password);
    request.output('Status', sql.NVarChar(500));

    const response = await request.execute('SP_GET_LOGIN');
    if (response.output.Status !== 'OK' || !response.recordset || response.recordset.length === 0) {
        throw JSON.stringify(new exception(
            sender,
            response.output.Status || 'Credenziali non valide.',
            sender,
            'internal error'
        ));
    }
    return buildUser(response.recordset[0], languageContext);
}

async function login(myRequest) {
    const sender = 'login';
    const languageContext = myRequest.LanguageContext;
    const userId = typeof myRequest.Userid === 'string' ? myRequest.Userid.trim() : '';
    const password = typeof myRequest.Password === 'string' ? myRequest.Password : '';

    try {
        await sql.connect(connection);
        const hashedUser = await loginWithStoredHash(sender, languageContext, userId, password);
        const user = hashedUser || await loginWithLegacyPassword(
            sender,
            languageContext,
            userId,
            password
        );
        return JSON.stringify(user);
    } catch (error) {
        if (typeof error === 'string') {
            throw error;
        }
        console.error('[Login Error]', error);
        throw JSON.stringify(new exception(
            sender,
            'Non è stato possibile completare l’accesso. Riprova più tardi.',
            error.name,
            error.stack
        ));
    }
}

module.exports = { login };
