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
        CompanyName: resultData.CompanyName || '',
        LanguageContext: activeLanguage,
        OffsetRows: config.OffsetRows,
        NextRows: config.NextRows
    };
}

async function addCompanyName(user) {
    const request = new sql.Request();
    request.input('IDAccount', sql.Int, user.IdAccount);
    const result = await request.query(`
        SELECT actor.Denominazione AS CompanyName
        FROM dbo.TAccount account
        INNER JOIN dbo.TAttoriContratti contract
            ON contract.IDContratto = account.IDContratto
        INNER JOIN dbo.TAttori actor
            ON actor.IDAttore = contract.IDAttore
        WHERE account.IDAccount = @IDAccount
    `);
    if (!result.recordset || result.recordset.length !== 1) {
        throw new Error('The account company could not be resolved.');
    }
    user.CompanyName = result.recordset[0].CompanyName || '';
    return user;
}

async function matchStoredAccounts(accounts, password) {
    const matches = [];
    for (const account of accounts) {
        if (typeof account.Password === 'string'
            && /^\$2[aby]\$\d\d\$/.test(account.Password)
            && await bcrypt.compare(password, account.Password)) {
            matches.push(account);
        }
    }
    return matches;
}

async function loginWithStoredHash(sender, languageContext, userId, password) {
    const lookup = new sql.Request();
    lookup.input('Userid', sql.VarChar(150), userId);
    const accountResult = await lookup.query(`
        SELECT IDAccount, Password
        FROM dbo.TAccount
        WHERE Username = @Userid
    `);
    const hashedAccounts = accountResult.recordset.filter((account) =>
        typeof account.Password === 'string'
        && /^\$2[aby]\$\d\d\$/.test(account.Password)
    );
    if (hashedAccounts.length === 0) {
        return null;
    }

    const matchingAccounts = await matchStoredAccounts(hashedAccounts, password);
    if (matchingAccounts.length === 0) {
        return null;
    }
    if (matchingAccounts.length > 1) {
        throw authenticationError(sender);
    }

    const account = matchingAccounts[0];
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
        return JSON.stringify(await addCompanyName(user));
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

async function getAccountSession(value, languageContext) {
    const accountId = Number(value);
    if (!Number.isSafeInteger(accountId) || accountId <= 0) {
        throw new Error('Invalid account ID.');
    }

    await sql.connect(connection);
    const request = new sql.Request();
    request.input('IDAccount', sql.Int, accountId);
    request.input('LanguageContext', sql.NVarChar(2), languageContext);
    const result = await request.execute('SP_GET_LOGIN_SESSION');
    if (!result.recordset || result.recordset.length !== 1) {
        throw new Error('The account session could not be resolved.');
    }
    return addCompanyName(buildUser(result.recordset[0], languageContext));
}

module.exports = { login, matchStoredAccounts, getAccountSession };
