const sql = require('mssql/msnodesqlv8');
const connection = require('../config.db');

function createError(code) {
    const error = new Error(code);
    error.code = code;
    return error;
}

function parseAccountId(value) {
    const accountId = Number(value);
    if (!Number.isSafeInteger(accountId) || accountId <= 0) {
        throw createError('INVALID_ACCOUNT');
    }
    return accountId;
}

async function getAccountContract(transaction, accountId) {
    const request = new sql.Request(transaction);
    request.input('IDAccount', sql.Int, accountId);
    const result = await request.query(`
        SELECT account.IDAccount, contract.IDContratto, contract.IDAttore,
            contract.IDPersona
        FROM dbo.TAccount account WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN dbo.TAttoriContratti contract WITH (UPDLOCK, HOLDLOCK)
            ON contract.IDContratto = account.IDContratto
        WHERE account.IDAccount = @IDAccount
          AND account.IsVisible = 1
          AND contract.IsVisible = 1
    `);
    if (!result.recordset || result.recordset.length !== 1) {
        throw createError('ACCOUNT_NOT_FOUND');
    }
    return result.recordset[0];
}

async function setDefaultContract(transaction, personId, contractId) {
    const request = new sql.Request(transaction);
    request.input('IDPersona', sql.Int, personId);
    request.input('IDContratto', sql.Int, contractId);
    await request.query(`
        UPDATE dbo.TAttoriContratti
        SET IsDefault = 0
        WHERE IDPersona = @IDPersona;

        UPDATE dbo.TAttoriContratti
        SET IsDefault = 1
        WHERE IDContratto = @IDContratto
          AND IDPersona = @IDPersona;
        IF @@ROWCOUNT <> 1
            THROW 51030, 'The selected account contract could not be made default.', 1;
    `);
}

async function getLinkedAccounts(value) {
    const accountId = parseAccountId(value);
    await sql.connect(connection);
    const request = new sql.Request();
    request.input('IDAccount', sql.Int, accountId);
    const result = await request.query(`
        SELECT linkedAccount.IDAccount, linkedAccount.Username AS Email,
            linkedContract.IDContratto, linkedContract.IDPersona,
            linkedContract.IsDefault, person.Nome, person.Cognome,
            actor.Denominazione AS CompanyName,
            currentAccount.IDAccount AS CurrentAccountId
        FROM dbo.TAccount currentAccount
        INNER JOIN dbo.TAttoriContratti currentContract
            ON currentContract.IDContratto = currentAccount.IDContratto
        INNER JOIN dbo.TAttoriContratti linkedContract
            ON linkedContract.IDPersona = currentContract.IDPersona
           AND linkedContract.IsVisible = 1
        INNER JOIN dbo.TAccount linkedAccount
            ON linkedAccount.IDContratto = linkedContract.IDContratto
           AND linkedAccount.IsVisible = 1
        INNER JOIN dbo.TAttori actor
            ON actor.IDAttore = linkedContract.IDAttore
        INNER JOIN dbo.TPersone person
            ON person.IDPersona = linkedContract.IDPersona
        WHERE currentAccount.IDAccount = @IDAccount
          AND currentAccount.IsVisible = 1
          AND currentContract.IsVisible = 1
        ORDER BY linkedContract.IsDefault DESC, actor.Denominazione,
            linkedAccount.Username
    `);
    if (!result.recordset || result.recordset.length === 0) {
        throw createError('ACCOUNT_NOT_FOUND');
    }
    return result.recordset.map((account) => ({
        IDAccount: account.IDAccount,
        Email: account.Email,
        IDContratto: account.IDContratto,
        IsDefault: Boolean(account.IsDefault),
        IsCurrent: account.IDAccount === account.CurrentAccountId,
        Nome: account.Nome || '',
        Cognome: account.Cognome || '',
        CompanyName: account.CompanyName || ''
    }));
}

async function linkAccount(currentValue, targetValue) {
    const currentAccountId = parseAccountId(currentValue);
    const targetAccountId = parseAccountId(targetValue);
    if (currentAccountId === targetAccountId) {
        throw createError('SAME_ACCOUNT');
    }

    await sql.connect(connection);
    const transaction = new sql.Transaction();
    await transaction.begin();
    try {
        const current = await getAccountContract(transaction, currentAccountId);
        const target = await getAccountContract(transaction, targetAccountId);
        if (current.IDPersona === target.IDPersona) {
            await setDefaultContract(transaction, current.IDPersona, target.IDContratto);
            await transaction.commit();
            return;
        }

        const updateRequest = new sql.Request(transaction);
        updateRequest.input('IDContratto', sql.Int, target.IDContratto);
        updateRequest.input('IDPersona', sql.Int, target.IDPersona);
        updateRequest.input('NewIDPersona', sql.Int, current.IDPersona);
        await updateRequest.query(`
            UPDATE dbo.TAttoriContratti
            SET IDPersona = @NewIDPersona
            WHERE IDContratto = @IDContratto
              AND IDPersona = @IDPersona;
            IF @@ROWCOUNT <> 1
                THROW 51031, 'The account identity could not be linked.', 1;
        `);

        await setDefaultContract(transaction, current.IDPersona, target.IDContratto);

        const deleteRequest = new sql.Request(transaction);
        deleteRequest.input('IDPersona', sql.Int, target.IDPersona);
        await deleteRequest.query(`
            DELETE FROM dbo.TPersone
            WHERE IDPersona = @IDPersona
              AND NOT EXISTS (
                  SELECT 1
                  FROM dbo.TAttoriContratti
                  WHERE IDPersona = @IDPersona
              )
        `);
        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function switchAccount(currentValue, targetValue) {
    const currentAccountId = parseAccountId(currentValue);
    const targetAccountId = parseAccountId(targetValue);

    await sql.connect(connection);
    const transaction = new sql.Transaction();
    await transaction.begin();
    try {
        const current = await getAccountContract(transaction, currentAccountId);
        const target = await getAccountContract(transaction, targetAccountId);
        if (current.IDPersona !== target.IDPersona) {
            throw createError('ACCOUNT_NOT_LINKED');
        }
        await setDefaultContract(transaction, current.IDPersona, target.IDContratto);
        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

module.exports = { getLinkedAccounts, linkAccount, switchAccount };
