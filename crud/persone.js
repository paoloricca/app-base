const crypto = require('crypto');
const bcrypt = require('bcrypt');
const sql = require('mssql/msnodesqlv8');
const connection = require('../config.db');

function createError(code) {
    const error = new Error(code);
    error.code = code;
    return error;
}

function parseId(value) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('INVALID_INPUT');
    }
    return id;
}

function parseDate(value) {
    if (value === undefined || value === null || value === '') {
        return null;
    }
    const dateParts = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (dateParts) {
        const day = Number(dateParts[1]);
        const month = Number(dateParts[2]);
        const year = Number(dateParts[3]);
        const date = new Date(year, month - 1, day);
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
            throw createError('INVALID_BIRTH_DATE');
        }
        return date;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        throw createError('INVALID_BIRTH_DATE');
    }
    return date;
}

function parseNullableBit(value) {
    if (value === undefined || value === null || value === '' || value === 'null') {
        return null;
    }
    if (value === true || value === 1 || value === 'true' || value === '1' || value === 'on') {
        return true;
    }
    if (value === false || value === 0 || value === 'false' || value === '0' || value === 'off') {
        return false;
    }
    throw createError('INVALID_INPUT');
}

function readPersonaFields(body) {
    const nome = typeof body.Nome === 'string' ? body.Nome.trim() : '';
    const cognome = typeof body.Cognome === 'string' ? body.Cognome.trim() : '';
    const codiceFiscale = typeof body.CodiceFiscale === 'string' ? body.CodiceFiscale.trim() : '';
    const sesso = typeof body.Sesso === 'string' ? body.Sesso.trim() : '';

    if (!nome || nome.length > 50 || !cognome || cognome.length > 50 ||
        codiceFiscale.length > 16 || sesso.length > 10) {
        throw createError('INVALID_PERSON_FIELDS');
    }

    return {
        Nome: nome,
        Cognome: cognome,
        DataNascita: parseDate(body.DataNascita),
        CodiceFiscale: codiceFiscale || null,
        Sesso: sesso || null,
        IsPublic: parseNullableBit(body.IsPublic)
    };
}

function parseSessionAccountId(value) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('INVALID_SESSION_ACCOUNT');
    }
    return id;
}

function parseSessionProfileId(value) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('INVALID_SESSION_PROFILE');
    }
    return id;
}

function parseSessionActorId(value) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('INVALID_SESSION_ACTOR');
    }
    return id;
}

function readAccountFields(body) {
    const email = typeof body.Email === 'string' ? body.Email.trim() : '';
    if (email.length > 50 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw createError('INVALID_EMAIL');
    }
    const isPublic = parseNullableBit(body.IsPublic);
    const isVisible = parseNullableBit(body.IsVisible);
    if (isPublic === null || isVisible === null) {
        throw createError('INVALID_INPUT');
    }
    return { email, isPublic, isVisible };
}

function generateAccountPassword() {
    const characterSets = [
        'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        'abcdefghijklmnopqrstuvwxyz',
        '0123456789',
        '!@#$%^&*()-_=+'
    ];
    const allCharacters = characterSets.join('');
    const characters = characterSets.map((set) => set[crypto.randomInt(set.length)]);
    while (characters.length < 15) {
        characters.push(allCharacters[crypto.randomInt(allCharacters.length)]);
    }
    for (let index = characters.length - 1; index > 0; index -= 1) {
        const swapIndex = crypto.randomInt(index + 1);
        [characters[index], characters[swapIndex]] = [characters[swapIndex], characters[index]];
    }
    return characters.join('');
}

function bindPersonaFields(request, fields, idIstanziatore) {
    request.input('Nome', sql.VarChar(50), fields.Nome);
    request.input('Cognome', sql.VarChar(50), fields.Cognome);
    request.input('DataNascita', sql.DateTime, fields.DataNascita);
    request.input('CodiceFiscale', sql.VarChar(16), fields.CodiceFiscale);
    request.input('Sesso', sql.Char(10), fields.Sesso);
    request.input('IsPublic', sql.Bit, fields.IsPublic);
    if (idIstanziatore !== undefined && idIstanziatore !== null) {
        request.input('IDIstanziatore', sql.Int, idIstanziatore);
    }
}

async function GetPersone(options, idAttore, languageContext) {
    const pageIndex = Number(options.pageIndex);
    const pageSize = Number(options.pageSize);
    if (!Number.isSafeInteger(pageIndex) || pageIndex < 1 ||
        !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100 ||
        (pageIndex - 1) * pageSize > 2147483647) {
        throw createError('INVALID_INPUT');
    }
    const actorId = parseSessionActorId(idAttore);

    const nome = typeof options.nome === 'string' ? options.nome.trim() : '';
    const cognome = typeof options.cognome === 'string' ? options.cognome.trim() : '';
    if (nome.length > 50 || cognome.length > 50) {
        throw createError('INVALID_INPUT');
    }
    const isPublic = parseNullableBit(options.isPublic);

    await sql.connect(connection);
    const request = new sql.Request();
    request.input('Nome', sql.VarChar(50), nome);
    request.input('Cognome', sql.VarChar(50), cognome);
    request.input('IsPublic', sql.Bit, isPublic);
    request.input('IDAttore', sql.Int, actorId);
    request.input('LanguageContext', sql.NVarChar(2), languageContext);
    request.input('OffsetRows', sql.Int, (pageIndex - 1) * pageSize);
    request.input('NextRows', sql.Int, pageSize);

    const from = `FROM dbo.TAttoriContratti contract
        INNER JOIN dbo.TPersone p ON p.IDPersona = contract.IDPersona
        INNER JOIN dbo.TAttori actor ON actor.IDAttore = contract.IDAttore
        WHERE contract.IDAttore = @IDAttore
        AND (@Nome = '' OR p.Nome LIKE '%' + @Nome + '%')
        AND (@Cognome = '' OR p.Cognome LIKE '%' + @Cognome + '%')
        AND (@IsPublic IS NULL OR p.IsPublic = @IsPublic)`;
    const result = await request.query(`
        SELECT COUNT_BIG(*) AS TotalRecord
        FROM (
            SELECT DISTINCT p.IDPersona
            ${from}
        ) people;

        SELECT DISTINCT p.IDPersona, p.Nome, p.Cognome,
            (
                SELECT TOP (1) account.Username
                FROM dbo.TAttoriContratti personContract
                INNER JOIN dbo.TAccount account
                    ON account.IDContratto = personContract.IDContratto
                WHERE personContract.IDPersona = p.IDPersona
                    AND personContract.IDAttore = @IDAttore
                ORDER BY account.IDAccount DESC
            ) AS Email,
            p.IsPublic, p.DataIstanza, p.IDIstanziatore
        ${from}
        ORDER BY p.IDPersona DESC
        OFFSET @OffsetRows ROWS FETCH NEXT @NextRows ROWS ONLY;

        ;WITH PagePeople AS (
            SELECT DISTINCT p.IDPersona
            ${from}
            ORDER BY p.IDPersona DESC
            OFFSET @OffsetRows ROWS FETCH NEXT @NextRows ROWS ONLY
        )
        SELECT DISTINCT PagePeople.IDPersona, UserProfile.IDGruppoOperativo,
            UserProfile.IDProfiloUtente,
            COALESCE(
                NULLIF(CASE @LanguageContext
                    WHEN 'GB' THEN UserProfile.Text_GB
                    ELSE UserProfile.Text_IT
                END, N''),
                NULLIF(UserProfile.Text_IT, N''),
                NULLIF(UserProfile.Text_GB, N''),
                UserProfile.Descrizione
            ) AS Description,
            CAST(CASE WHEN ProfileResource.IsDefault = 1 THEN 1 ELSE 0 END AS bit) AS IsDefault
        FROM PagePeople
        INNER JOIN dbo.TAttoriContratti Contract
            ON Contract.IDPersona = PagePeople.IDPersona
            AND Contract.IDAttore = @IDAttore
        INNER JOIN dbo.TAccount Account ON Account.IDContratto = Contract.IDContratto
        INNER JOIN dbo.TProfiliUtenteRisorse ProfileResource
            ON ProfileResource.IDAccount = Account.IDAccount
            AND ProfileResource.IDOwner = @IDAttore
        INNER JOIN dbo.TProfiliUtente UserProfile
            ON UserProfile.IDOwner = ProfileResource.IDOwner
            AND UserProfile.IDGruppoOperativo = ProfileResource.IDGruppoOperativo
            AND UserProfile.IDProfiloUtente = ProfileResource.IDProfiloUtente
        ORDER BY PagePeople.IDPersona, IsDefault DESC, Description;
    `);

    const profilesByPerson = new Map();
    result.recordsets[2].forEach((profile) => {
        const profiles = profilesByPerson.get(profile.IDPersona) || [];
        const existing = profiles.find((item) =>
            item.IDGruppoOperativo === profile.IDGruppoOperativo &&
            item.IDProfiloUtente === profile.IDProfiloUtente
        );
        if (existing) {
            existing.IsDefault = existing.IsDefault || profile.IsDefault;
        } else {
            profiles.push(profile);
        }
        profilesByPerson.set(profile.IDPersona, profiles);
    });

    const people = result.recordsets[1].map((person) => Object.assign({}, person, {
        Profiles: profilesByPerson.get(person.IDPersona) || []
    }));
    return {
        resultdata: people,
        TotalRecord: Number(result.recordsets[0][0].TotalRecord)
    };
}

async function GetPersona(value) {
    const id = parseId(value);
    await sql.connect(connection);
    const request = new sql.Request();
    request.input('IDPersona', sql.Int, id);
    const result = await request.query(`
        SELECT IDPersona, Nome, Cognome, DataNascita, CodiceFiscale,
            Sesso, IsPublic, DataIstanza, IDIstanziatore
        FROM dbo.TPersone
        WHERE IDPersona = @IDPersona
    `);
    if (result.recordset.length === 0) {
        throw createError('PERSON_NOT_FOUND');
    }
    return result.recordset[0];
}

async function GetGestioneUtentiPermissions(value) {
    const profileId = parseSessionProfileId(value);
    await sql.connect(connection);

    const processRequest = new sql.Request();
    processRequest.input('PageUrl', sql.VarChar(50), 'Configuration/frmSystemUsers');
    const processResult = await processRequest.query(`
        SELECT IDProcesso
        FROM dbo.TProcessi
        WHERE PageUrl = @PageUrl
    `);
    if (processResult.recordset.length !== 1) {
        throw createError('USER_MANAGEMENT_PROCESS_NOT_FOUND');
    }

    const request = new sql.Request();
    request.input('IDProfiloUtente', sql.Int, profileId);
    request.input('IDProcesso', sql.Int, processResult.recordset[0].IDProcesso);
    const result = await request.query(`
        SELECT a.Codice AS ActionName, a.IsPrimary,
            CAST(CASE WHEN permission.IDProcesso IS NULL THEN 0 ELSE 1 END AS bit) AS IsAllowed
        FROM dbo.TProcessiAzioniCustom processAction
        INNER JOIN dbo.TProcessiAzioni a
            ON a.IDProcessoAzione = processAction.IDProcessoAzione
        LEFT JOIN dbo.TProfiliUtenteAbilitazioni permission
            ON permission.IDProcesso = processAction.IDProcesso
            AND permission.IDProcessoAzione = processAction.IDProcessoAzione
            AND permission.IDProfiloUtente = @IDProfiloUtente
        WHERE processAction.IDProcesso = @IDProcesso
    `);

    return result.recordset.reduce((permissions, action) => {
        if (action.ActionName === 'Inserimento' && action.IsPrimary) {
            permissions.canInsert = action.IsAllowed;
        } else if (action.ActionName === 'Modifica') {
            permissions.canEdit = action.IsAllowed;
        } else if (action.ActionName === 'Cancellazione') {
            permissions.canDelete = action.IsAllowed;
        } else if (action.ActionName === 'Account') {
            permissions.canAccount = action.IsAllowed;
        }
        return permissions;
    }, { canInsert: false, canEdit: false, canDelete: false, canAccount: false });
}

async function GetPersonaAccount(value, idAttore) {
    const id = parseId(value);
    const actorId = parseSessionActorId(idAttore);
    await sql.connect(connection);
    const request = new sql.Request();
    request.input('IDPersona', sql.Int, id);
    request.input('IDAttore', sql.Int, actorId);
    const result = await request.query(`
        SELECT a.IDAccount, a.Username AS Email, a.Password,
            a.IsPublic, a.IsVisible
        FROM dbo.TAttoriContratti contract
        INNER JOIN dbo.TAccount a ON a.IDContratto = contract.IDContratto
        WHERE contract.IDPersona = @IDPersona
          AND contract.IDAttore = @IDAttore
    `);
    if (result.recordset.length > 1) {
        throw createError('MULTIPLE_PERSON_ACCOUNTS');
    }
    if (result.recordset.length === 0) {
        return { exists: false };
    }
    const account = result.recordset[0];
    const passwordIsHashed = typeof account.Password === 'string'
        && /^\$2[aby]\$\d\d\$/.test(account.Password);
    return {
        exists: true,
        email: account.Email,
        password: passwordIsHashed ? '' : account.Password || '',
        passwordIsHashed,
        isPublic: account.IsPublic === true,
        isVisible: account.IsVisible === true
    };
}

async function SavePersonaAccount(value, body, idAttore) {
    const id = parseId(value);
    const actorId = parseSessionActorId(idAttore);
    const fields = readAccountFields(body);
    const isPublic = fields.isVisible && fields.isPublic;
    await sql.connect(connection);

    const transaction = new sql.Transaction();
    await transaction.begin();
    try {
        const personRequest = new sql.Request(transaction);
        personRequest.input('IDPersona', sql.Int, id);
        const personResult = await personRequest.query(`
            SELECT IDPersona
            FROM dbo.TPersone
            WHERE IDPersona = @IDPersona
        `);
        if (personResult.recordset.length === 0) {
            throw createError('PERSON_NOT_FOUND');
        }

        const accountRequest = new sql.Request(transaction);
        accountRequest.input('IDPersona', sql.Int, id);
        accountRequest.input('IDAttore', sql.Int, actorId);
        const accountResult = await accountRequest.query(`
            SELECT contract.IDContratto, a.IDAccount, a.Password
            FROM dbo.TAttoriContratti contract WITH (UPDLOCK, HOLDLOCK)
            LEFT JOIN dbo.TAccount a WITH (UPDLOCK, HOLDLOCK)
                ON a.IDContratto = contract.IDContratto
            WHERE contract.IDPersona = @IDPersona
              AND contract.IDAttore = @IDAttore
        `);
        if (accountResult.recordset.length > 1) {
            throw createError('MULTIPLE_PERSON_ACCOUNTS');
        }

        let accountId;
        let savedPassword;
        let created = false;
        if (accountResult.recordset.length === 1 && accountResult.recordset[0].IDAccount) {
            accountId = accountResult.recordset[0].IDAccount;
            savedPassword = accountResult.recordset[0].Password || '';
            const updateRequest = new sql.Request(transaction);
            updateRequest.input('IDAccount', sql.Int, accountId);
            updateRequest.input('IDPersona', sql.Int, id);
            updateRequest.input('IDAttore', sql.Int, actorId);
            updateRequest.input('Email', sql.VarChar(50), fields.email);
            updateRequest.input('IsPublic', sql.Bit, isPublic);
            updateRequest.input('IsVisible', sql.Bit, fields.isVisible);
            await updateRequest.query(`
                UPDATE account
                SET Username = @Email, IsPublic = @IsPublic, IsVisible = @IsVisible
                FROM dbo.TAccount account
                WHERE account.IDAccount = @IDAccount;

                UPDATE contract
                SET Email = @Email, IsVisible = @IsVisible
                FROM dbo.TAttoriContratti contract
                INNER JOIN dbo.TAccount account ON account.IDContratto = contract.IDContratto
                WHERE account.IDAccount = @IDAccount
                  AND contract.IDPersona = @IDPersona
                  AND contract.IDAttore = @IDAttore;
            `);
        } else {
            created = true;
            const password = generateAccountPassword();
            let contractId;
            if (accountResult.recordset.length === 1) {
                contractId = accountResult.recordset[0].IDContratto;
                const contractRequest = new sql.Request(transaction);
                contractRequest.input('IDContratto', sql.Int, contractId);
                contractRequest.input('Email', sql.VarChar(50), fields.email);
                contractRequest.input('IsVisible', sql.Bit, fields.isVisible);
                await contractRequest.query(`
                    UPDATE dbo.TAttoriContratti
                    SET Email = @Email, IsVisible = @IsVisible
                    WHERE IDContratto = @IDContratto
                `);
            } else {
                const contractRequest = new sql.Request(transaction);
                contractRequest.input('IDAttore', sql.Int, actorId);
                contractRequest.input('IDPersona', sql.Int, id);
                contractRequest.input('Email', sql.VarChar(50), fields.email);
                contractRequest.input('IsVisible', sql.Bit, fields.isVisible);
                const contractResult = await contractRequest.query(`
                    INSERT INTO dbo.TAttoriContratti
                        (IDAttore, IDPersona, Email, IsVisible, DataIstanza)
                    OUTPUT INSERTED.IDContratto
                    VALUES (@IDAttore, @IDPersona, @Email, @IsVisible, GETDATE())
                `);
                contractId = contractResult.recordset[0].IDContratto;
            }

            const insertRequest = new sql.Request(transaction);
            insertRequest.input('IDContratto', sql.Int, contractId);
            insertRequest.input('Username', sql.VarChar(50), fields.email);
            insertRequest.input('Password', sql.VarChar(15), password);
            insertRequest.input('IsPublic', sql.Bit, isPublic);
            insertRequest.input('IsVisible', sql.Bit, fields.isVisible);
            const insertResult = await insertRequest.query(`
                INSERT INTO dbo.TAccount
                    (IDContratto, Username, Password, IsPublic, IsVisible, DataIstanza)
                OUTPUT INSERTED.IDAccount
                VALUES
                    (@IDContratto, @Username, @Password, @IsPublic, @IsVisible, GETDATE())
            `);
            accountId = insertResult.recordset[0].IDAccount;
            savedPassword = password;

            const logRequest = new sql.Request(transaction);
            logRequest.input('IDAccount', sql.Int, accountId);
            logRequest.input('Email', sql.NVarChar(200), fields.email);
            logRequest.input('Password', sql.NVarChar(100), password);
            await logRequest.query(`
                INSERT INTO dbo.TAccountLog (IDAccount, Email, Password, DataRegistrazione)
                VALUES (@IDAccount, @Email, @Password, CONVERT(date, GETDATE()))
            `);
        }

        if (!fields.isVisible) {
            const visibilityRequest = new sql.Request(transaction);
            visibilityRequest.input('IDPersona', sql.Int, id);
            await visibilityRequest.query(`
                UPDATE dbo.TPersone
                SET IsPublic = 0
                WHERE IDPersona = @IDPersona
            `);
        }

        await transaction.commit();
        return {
            exists: true,
            email: fields.email,
            password: savedPassword,
            isPublic,
            isVisible: fields.isVisible,
            created
        };
    } catch (error) {
        await transaction.rollback();
        if (error.number === 2601 || error.number === 2627) {
            throw createError('DUPLICATE_ACCOUNT_EMAIL');
        }
        throw error;
    }
}

async function CreatePersona(body, idIstanziatore, idAttore) {
    const fields = readPersonaFields(body);
    const creatorId = parseSessionAccountId(idIstanziatore);
    const actorId = parseSessionActorId(idAttore);
    await sql.connect(connection);
    const transaction = new sql.Transaction();
    await transaction.begin();
    const request = new sql.Request(transaction);
    bindPersonaFields(request, fields, creatorId);
    request.input('IDAttore', sql.Int, actorId);
    try {
        const result = await request.query(`
            SET XACT_ABORT ON;
            DECLARE @NewPerson TABLE (IDPersona INT NOT NULL);

            INSERT INTO dbo.TPersone
                (Nome, Cognome, DataNascita, CodiceFiscale, Sesso,
                    IsPublic, DataIstanza, IDIstanziatore)
            OUTPUT INSERTED.IDPersona INTO @NewPerson
            VALUES
                (@Nome, @Cognome, @DataNascita, @CodiceFiscale, @Sesso,
                    @IsPublic, GETDATE(), @IDIstanziatore);

            INSERT INTO dbo.TAttoriContratti
                (IDAttore, IDPersona, Email, IsVisible, DataIstanza)
            SELECT @IDAttore, IDPersona, '', 1, GETDATE()
            FROM @NewPerson;

            SELECT IDPersona FROM @NewPerson;
        `);
        await transaction.commit();
        return result.recordset[0].IDPersona;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function CreateCollaboratorInvitation(body, sessionUser) {
    const email = typeof body.Email === 'string' ? body.Email.trim().toLowerCase() : '';
    const nome = typeof body.Nome === 'string' ? body.Nome.trim() : '';
    const cognome = typeof body.Cognome === 'string' ? body.Cognome.trim() : '';
    const profileGroupId = parseOptionalInvitationProfileId(body.IDGruppoOperativo);
    const profileId = parseOptionalInvitationProfileId(body.IDProfiloUtente);
    if ((profileGroupId === null) !== (profileId === null)) {
        throw createError('INVALID_INVITATION_PROFILE');
    }
    const profileContext = profileGroupId === null
        ? null
        : { IDGruppoOperativo: profileGroupId, IDProfiloUtente: profileId };
    const language = typeof body.InvitationLanguage === 'string'
        ? body.InvitationLanguage
        : sessionUser.LanguageContext;
    if (!['IT', 'GB', 'ES', 'CN'].includes(language)) {
        throw createError('INVALID_INVITATION_LANGUAGE');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 50) {
        throw createError('INVALID_EMAIL');
    }
    if (nome.length > 50 || cognome.length > 50) {
        throw createError('INVALID_COLLABORATOR_NAME');
    }

    const creatorId = parseSessionAccountId(sessionUser.IdAccount);
    const actorId = parseSessionActorId(sessionUser.IdAttore);
    const temporaryPassword = crypto.randomBytes(48).toString('base64');
    const temporaryPasswordHash = await bcrypt.hash(temporaryPassword, 12);
    await sql.connect(connection);

    const transaction = new sql.Transaction();
    await transaction.begin();
    try {
        const request = new sql.Request(transaction);
        request.input('IDAttore', sql.Int, actorId);
        request.input('Email', sql.VarChar(50), email);
        request.input('Nome', sql.VarChar(50), nome || null);
        request.input('Cognome', sql.VarChar(50), cognome || null);
        request.input('IDIstanziatore', sql.Int, creatorId);
        request.input('TemporaryPasswordHash', sql.VarChar(255), temporaryPasswordHash);
        const existing = await request.query(`
            SET XACT_ABORT ON;
            DECLARE @LockResult INT;
            DECLARE @LockResource NVARCHAR(255);
            SET @LockResource = N'COLLABORATOR_INVITE:'
                + CONVERT(NVARCHAR(20), @IDAttore) + N':' + UPPER(@Email);
            EXEC @LockResult = sys.sp_getapplock
                @Resource = @LockResource,
                @LockMode = 'Exclusive',
                @LockOwner = 'Transaction',
                @LockTimeout = 10000;
            IF @LockResult < 0
                THROW 51020, 'Could not acquire the collaborator invitation lock.', 1;

            SELECT actor.Denominazione, contract.IDContratto, contract.IDPersona,
                account.IDAccount, account.IsPublic, person.Nome, person.Cognome
            FROM dbo.TAttori actor WITH (UPDLOCK, HOLDLOCK)
            LEFT JOIN dbo.TAttoriContratti contract WITH (UPDLOCK, HOLDLOCK)
                ON contract.IDAttore = actor.IDAttore
                AND LOWER(LTRIM(RTRIM(contract.Email))) = @Email
            LEFT JOIN dbo.TAccount account WITH (UPDLOCK, HOLDLOCK)
                ON account.IDContratto = contract.IDContratto
                AND LOWER(LTRIM(RTRIM(account.Username))) = @Email
            LEFT JOIN dbo.TPersone person WITH (UPDLOCK, HOLDLOCK)
                ON person.IDPersona = contract.IDPersona
            WHERE actor.IDAttore = @IDAttore;
        `);
        if (!existing.recordset || existing.recordset.length !== 1) {
            throw createError('INVALID_SESSION_ACTOR');
        }
        const existingInvitation = existing.recordset[0];
        if (existingInvitation.IDAccount) {
            if (existingInvitation.IsPublic === true || existingInvitation.IsPublic === 1) {
                throw createError('DUPLICATE_ACCOUNT_EMAIL');
            }
            const updateRequest = new sql.Request(transaction);
            updateRequest.input('IDPersona', sql.Int, existingInvitation.IDPersona);
            updateRequest.input('IDAccount', sql.Int, existingInvitation.IDAccount);
            updateRequest.input('Nome', sql.VarChar(50), nome);
            updateRequest.input('Cognome', sql.VarChar(50), cognome);
            updateRequest.input('PasswordHash', sql.VarChar(255), temporaryPasswordHash);
            await updateRequest.query(`
                UPDATE dbo.TPersone
                SET Nome = CASE WHEN @Nome = '' THEN Nome ELSE @Nome END,
                    Cognome = CASE WHEN @Cognome = '' THEN Cognome ELSE @Cognome END
                WHERE IDPersona = @IDPersona AND IsPublic = 0;
                IF @@ROWCOUNT <> 1
                    THROW 51021, 'The pending collaborator person could not be updated.', 1;

                UPDATE dbo.TAccount
                SET Password = @PasswordHash
                WHERE IDAccount = @IDAccount AND IsPublic = 0;
                IF @@ROWCOUNT <> 1
                    THROW 51021, 'The pending collaborator account could not be updated.', 1;
            `);
            await assignInvitedCollaboratorToProfile(
                transaction,
                actorId,
                existingInvitation.IDAccount,
                profileContext
            );
            await transaction.commit();
            return {
                IDAccount: existingInvitation.IDAccount,
                IDPersona: existingInvitation.IDPersona,
                IDContratto: existingInvitation.IDContratto,
                IDAttore: actorId,
                email,
                name: nome || existingInvitation.Nome || '',
                companyName: existingInvitation.Denominazione,
                adminName: sessionUser.Nome || '',
                adminSurname: sessionUser.Cognome || '',
                adminEmail: sessionUser.Email,
                language,
                created: false
            };
        }
        if (existingInvitation.IDContratto || existingInvitation.IDPersona) {
            throw createError('DUPLICATE_ACCOUNT_EMAIL');
        }

        const personRequest = new sql.Request(transaction);
        personRequest.input('Nome', sql.VarChar(50), nome);
        personRequest.input('Cognome', sql.VarChar(50), cognome);
        personRequest.input('IDIstanziatore', sql.Int, creatorId);
        const personResult = await personRequest.query(`
            INSERT INTO dbo.TPersone
                (Nome, Cognome, IsPublic, DataIstanza, IDIstanziatore)
            OUTPUT INSERTED.IDPersona
            VALUES (@Nome, @Cognome, 0, GETDATE(), @IDIstanziatore)
        `);
        const personId = personResult.recordset[0].IDPersona;

        const contractRequest = new sql.Request(transaction);
        contractRequest.input('IDAttore', sql.Int, actorId);
        contractRequest.input('IDPersona', sql.Int, personId);
        contractRequest.input('Email', sql.VarChar(50), email);
        const contractResult = await contractRequest.query(`
            INSERT INTO dbo.TAttoriContratti
                (IDAttore, IDPersona, Email, IsVisible, DataIstanza)
            OUTPUT INSERTED.IDContratto
            VALUES (@IDAttore, @IDPersona, @Email, 1, GETDATE())
        `);
        const contractId = contractResult.recordset[0].IDContratto;

        const accountRequest = new sql.Request(transaction);
        accountRequest.input('IDContratto', sql.Int, contractId);
        accountRequest.input('Email', sql.VarChar(50), email);
        accountRequest.input('PasswordHash', sql.VarChar(255), temporaryPasswordHash);
        const accountResult = await accountRequest.query(`
            INSERT INTO dbo.TAccount
                (IDContratto, Username, Password, IsPublic, IsVisible, DataIstanza)
            OUTPUT INSERTED.IDAccount
            VALUES (@IDContratto, @Email, @PasswordHash, 0, 1, GETDATE())
        `);
        const accountId = accountResult.recordset[0].IDAccount;

        await assignInvitedCollaboratorToProfile(
            transaction,
            actorId,
            accountId,
            profileContext
        );
        await transaction.commit();
        return {
            IDAccount: accountId,
            IDPersona: personId,
            IDContratto: contractId,
            IDAttore: actorId,
            email,
            name: nome,
            companyName: existingInvitation.Denominazione,
            adminName: sessionUser.Nome || '',
            adminSurname: sessionUser.Cognome || '',
            adminEmail: sessionUser.Email,
            language,
            created: true
        };
    } catch (error) {
        await transaction.rollback();
        if (error.number === 2601 || error.number === 2627) {
            throw createError('DUPLICATE_ACCOUNT_EMAIL');
        }
        throw error;
    }
}

function parseOptionalInvitationProfileId(value) {
    if (value === undefined || value === null || value === '') {
        return null;
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw createError('INVALID_INVITATION_PROFILE');
    }
    return parsed;
}

async function assignInvitedCollaboratorToProfile(
    transaction,
    actorId,
    accountId,
    profileContext
) {
    if (!profileContext) {
        return;
    }

    const profileRequest = new sql.Request(transaction);
    profileRequest.input('IDOwner', sql.Int, actorId);
    profileRequest.input('IDGruppoOperativo', sql.Int, profileContext.IDGruppoOperativo);
    profileRequest.input('IDProfiloUtente', sql.Int, profileContext.IDProfiloUtente);
    const profileResult = await profileRequest.query(`
        SELECT TOP (1) profile.IDProfiloUtente
        FROM dbo.TProfiliUtente profile WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN dbo.TGruppiOperativi operatingGroup WITH (HOLDLOCK)
            ON operatingGroup.IDOwner = profile.IDOwner
            AND operatingGroup.IDGruppoOperativo = profile.IDGruppoOperativo
        WHERE profile.IDOwner = @IDOwner
          AND profile.IDGruppoOperativo = @IDGruppoOperativo
          AND profile.IDProfiloUtente = @IDProfiloUtente
          AND profile.IsVisible = 1
          AND operatingGroup.IsVisible = 1
    `);
    if (!profileResult.recordset || profileResult.recordset.length !== 1) {
        throw createError('INVALID_INVITATION_PROFILE');
    }

    const resourceRequest = new sql.Request(transaction);
    resourceRequest.input('IDOwner', sql.Int, actorId);
    resourceRequest.input('IDAccount', sql.Int, accountId);
    resourceRequest.input('IDGruppoOperativo', sql.Int, profileContext.IDGruppoOperativo);
    resourceRequest.input('IDProfiloUtente', sql.Int, profileContext.IDProfiloUtente);
    await resourceRequest.query(`
        UPDATE dbo.TProfiliUtenteRisorse
        SET IsDefault = 0
        WHERE IDOwner = @IDOwner AND IDAccount = @IDAccount;

        IF EXISTS (
            SELECT 1
            FROM dbo.TProfiliUtenteRisorse
            WHERE IDOwner = @IDOwner
              AND IDGruppoOperativo = @IDGruppoOperativo
              AND IDProfiloUtente = @IDProfiloUtente
              AND IDAccount = @IDAccount
        )
        BEGIN
            UPDATE dbo.TProfiliUtenteRisorse
            SET IsDefault = 1
            WHERE IDOwner = @IDOwner
              AND IDGruppoOperativo = @IDGruppoOperativo
              AND IDProfiloUtente = @IDProfiloUtente
              AND IDAccount = @IDAccount;
        END
        ELSE
        BEGIN
            INSERT INTO dbo.TProfiliUtenteRisorse
                (IDOwner, IDGruppoOperativo, IDProfiloUtente, IDAccount, IsDefault)
            VALUES
                (@IDOwner, @IDGruppoOperativo, @IDProfiloUtente, @IDAccount, 1);
        END;
    `);
}

async function DeletePendingCollaboratorInvitation(invitation) {
    await sql.connect(connection);
    const transaction = new sql.Transaction();
    await transaction.begin();
    try {
        const request = new sql.Request(transaction);
        request.input('IDAccount', sql.Int, invitation.IDAccount);
        request.input('IDContratto', sql.Int, invitation.IDContratto);
        request.input('IDPersona', sql.Int, invitation.IDPersona);
        request.input('IDAttore', sql.Int, invitation.IDAttore);
        const result = await request.query(`
            DELETE FROM dbo.TProfiliUtenteRisorse
            WHERE IDAccount = @IDAccount AND IDOwner = @IDAttore;

            DELETE FROM dbo.TAccount
            WHERE IDAccount = @IDAccount AND IsPublic = 0;
            IF @@ROWCOUNT <> 1
                THROW 51022, 'The pending collaborator account could not be removed.', 1;

            DELETE FROM dbo.TAttoriContratti
            WHERE IDContratto = @IDContratto
              AND IDPersona = @IDPersona
              AND IDAttore = @IDAttore;
            IF @@ROWCOUNT <> 1
                THROW 51022, 'The pending collaborator contract could not be removed.', 1;

            DELETE FROM dbo.TPersone
            WHERE IDPersona = @IDPersona
              AND IsPublic = 0
              AND NOT EXISTS (
                    SELECT 1
                    FROM dbo.TAttoriContratti
                    WHERE IDPersona = @IDPersona
              );
            IF @@ROWCOUNT <> 1
                THROW 51022, 'The pending collaborator person could not be removed.', 1;
        `);
        await transaction.commit();
        return result.rowsAffected;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function HasPublicAccountForEmail(email) {
    await sql.connect(connection);
    const request = new sql.Request();
    request.input('Email', sql.VarChar(50), email.trim().toLowerCase());
    const result = await request.query(`
        SELECT TOP (1) IDAccount
        FROM dbo.TAccount
        WHERE LOWER(LTRIM(RTRIM(Username))) = @Email
          AND IsPublic = 1
          AND IsVisible = 1
    `);
    return Boolean(result.recordset && result.recordset.length);
}

async function ActivateCollaboratorInvitation(invitation, passwordHash, existingAccountId) {
    await sql.connect(connection);
    const transaction = new sql.Transaction();
    await transaction.begin();
    try {
        const accountRequest = new sql.Request(transaction);
        accountRequest.input('IDAccount', sql.Int, invitation.IDAccount);
        accountRequest.input('IDPersona', sql.Int, invitation.IDPersona);
        accountRequest.input('IDContratto', sql.Int, invitation.IDContratto);
        accountRequest.input('IDAttore', sql.Int, invitation.IDAttore);
        const accountResult = await accountRequest.query(`
            SELECT account.IDAccount, contract.IDAttore, contract.IDContratto,
                contract.IDPersona, account.Username AS Email,
                person.Nome, person.Cognome, actor.Denominazione AS CompanyName,
                defaultProfile.IDProfiloUtente AS IDProfiloUtenteDefault,
                defaultProfile.IDGruppoOperativo AS IDGruppoOperativoDefault,
                defaultProfile.ProfileText_IT, defaultProfile.ProfileText_GB,
                defaultProfile.GroupText_IT, defaultProfile.GroupText_GB
            FROM dbo.TAccount account WITH (UPDLOCK, HOLDLOCK)
            INNER JOIN dbo.TAttoriContratti contract WITH (UPDLOCK, HOLDLOCK)
                ON contract.IDContratto = account.IDContratto
            INNER JOIN dbo.TPersone person WITH (UPDLOCK, HOLDLOCK)
                ON person.IDPersona = contract.IDPersona
            INNER JOIN dbo.TAttori actor
                ON actor.IDAttore = contract.IDAttore
            OUTER APPLY (
                SELECT TOP (1)
                    resource.IDProfiloUtente,
                    resource.IDGruppoOperativo,
                    COALESCE(NULLIF(profile.Text_IT, N''), profile.Descrizione) AS ProfileText_IT,
                    COALESCE(NULLIF(profile.Text_GB, N''), profile.Descrizione) AS ProfileText_GB,
                    operatingGroup.Text_IT AS GroupText_IT,
                    operatingGroup.Text_GB AS GroupText_GB
                FROM dbo.TProfiliUtenteRisorse resource
                INNER JOIN dbo.TProfiliUtente profile
                    ON profile.IDOwner = resource.IDOwner
                    AND profile.IDGruppoOperativo = resource.IDGruppoOperativo
                    AND profile.IDProfiloUtente = resource.IDProfiloUtente
                INNER JOIN dbo.TGruppiOperativi operatingGroup
                    ON operatingGroup.IDOwner = resource.IDOwner
                    AND operatingGroup.IDGruppoOperativo = resource.IDGruppoOperativo
                WHERE resource.IDOwner = contract.IDAttore
                  AND resource.IDAccount = account.IDAccount
                  AND resource.IsDefault = 1
                ORDER BY resource.IDGruppoOperativo, resource.IDProfiloUtente
            ) defaultProfile
            WHERE account.IDAccount = @IDAccount
              AND contract.IDContratto = @IDContratto
              AND contract.IDPersona = @IDPersona
              AND contract.IDAttore = @IDAttore
              AND account.IsPublic = 0
              AND account.IsVisible = 1
              AND contract.IsVisible = 1
        `);
        if (!accountResult.recordset || accountResult.recordset.length !== 1) {
            throw createError('INVALID_INVITATION');
        }
        const user = accountResult.recordset[0];

        if (existingAccountId) {
            const existingAccountRequest = new sql.Request(transaction);
            existingAccountRequest.input('IDAccount', sql.Int, existingAccountId);
            existingAccountRequest.input('Email', sql.VarChar(50), invitation.email);
            const existingAccountResult = await existingAccountRequest.query(`
                SELECT contract.IDPersona, person.Nome, person.Cognome
                FROM dbo.TAccount account WITH (UPDLOCK, HOLDLOCK)
                INNER JOIN dbo.TAttoriContratti contract WITH (UPDLOCK, HOLDLOCK)
                    ON contract.IDContratto = account.IDContratto
                INNER JOIN dbo.TPersone person WITH (UPDLOCK, HOLDLOCK)
                    ON person.IDPersona = contract.IDPersona
                WHERE account.IDAccount = @IDAccount
                  AND LOWER(LTRIM(RTRIM(account.Username))) = @Email
                  AND account.IsPublic = 1
                  AND account.IsVisible = 1
                  AND contract.IsVisible = 1
            `);
            if (!existingAccountResult.recordset || existingAccountResult.recordset.length !== 1) {
                throw createError('INVALID_CREDENTIALS');
            }

            const existingPerson = existingAccountResult.recordset[0];
            const updateContractRequest = new sql.Request(transaction);
            updateContractRequest.input('IDContratto', sql.Int, invitation.IDContratto);
            updateContractRequest.input('IDPersona', sql.Int, invitation.IDPersona);
            updateContractRequest.input('NewIDPersona', sql.Int, existingPerson.IDPersona);
            await updateContractRequest.query(`
                UPDATE dbo.TAttoriContratti
                SET IDPersona = @NewIDPersona, IsDefault = 1
                WHERE IDContratto = @IDContratto
                  AND IDPersona = @IDPersona
                  AND IsVisible = 1;
                IF @@ROWCOUNT <> 1
                    THROW 51023, 'The invitation contract could not be linked to the account person.', 1;

                UPDATE dbo.TAttoriContratti
                SET IsDefault = 0
                WHERE IDPersona = @NewIDPersona
                  AND IDContratto <> @IDContratto;
            `);

            const deletePendingPersonRequest = new sql.Request(transaction);
            deletePendingPersonRequest.input('IDPersona', sql.Int, invitation.IDPersona);
            await deletePendingPersonRequest.query(`
                DELETE FROM dbo.TPersone
                WHERE IDPersona = @IDPersona
                  AND IsPublic = 0
                  AND NOT EXISTS (
                      SELECT 1
                      FROM dbo.TAttoriContratti
                      WHERE IDPersona = @IDPersona
                  )
            `);
            user.IDPersona = existingPerson.IDPersona;
            user.Nome = existingPerson.Nome;
            user.Cognome = existingPerson.Cognome;
        }

        const updateAccountRequest = new sql.Request(transaction);
        updateAccountRequest.input('IDAccount', sql.Int, invitation.IDAccount);
        let accountUpdate;
        if (existingAccountId) {
            accountUpdate = await updateAccountRequest.query(`
                UPDATE dbo.TAccount
                SET IsPublic = 1
                WHERE IDAccount = @IDAccount AND IsPublic = 0
            `);
        } else {
            updateAccountRequest.input('PasswordHash', sql.VarChar(255), passwordHash);
            accountUpdate = await updateAccountRequest.query(`
                UPDATE dbo.TAccount
                SET Password = @PasswordHash, IsPublic = 1
                WHERE IDAccount = @IDAccount AND IsPublic = 0
            `);
        }
        if (!accountUpdate.rowsAffected || accountUpdate.rowsAffected[0] !== 1) {
            throw createError('INVALID_INVITATION');
        }

        if (!existingAccountId) {
            const updatePersonRequest = new sql.Request(transaction);
            updatePersonRequest.input('IDPersona', sql.Int, invitation.IDPersona);
            const personUpdate = await updatePersonRequest.query(`
                UPDATE dbo.TPersone
                SET IsPublic = 1
                WHERE IDPersona = @IDPersona
            `);
            if (!personUpdate.rowsAffected || personUpdate.rowsAffected[0] !== 1) {
                throw createError('INVALID_INVITATION');
            }

            const logRequest = new sql.Request(transaction);
            logRequest.input('IDAccount', sql.Int, invitation.IDAccount);
            logRequest.input('Email', sql.NVarChar(200), user.Email);
            logRequest.input('PasswordHash', sql.NVarChar(255), passwordHash);
            await logRequest.query(`
                INSERT INTO dbo.TAccountLog (IDAccount, Email, Password, DataRegistrazione)
                VALUES (@IDAccount, @Email, @PasswordHash, CONVERT(date, GETDATE()))
            `);
        }

        await transaction.commit();
        return user;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function UpdatePersona(value, body) {
    const id = parseId(value);
    const fields = readPersonaFields(body);
    await sql.connect(connection);
    const request = new sql.Request();
    request.input('IDPersona', sql.Int, id);
    bindPersonaFields(request, fields, null);
    const result = await request.query(`
        UPDATE dbo.TPersone
        SET Nome = @Nome, Cognome = @Cognome, DataNascita = @DataNascita,
            CodiceFiscale = @CodiceFiscale, Sesso = @Sesso, IsPublic = @IsPublic
        WHERE IDPersona = @IDPersona
    `);
    if (result.rowsAffected[0] === 0) {
        throw createError('PERSON_NOT_FOUND');
    }
}

async function DeletePersona(value) {
    const id = parseId(value);
    await sql.connect(connection);
    const request = new sql.Request();
    request.input('IDPersona', sql.Int, id);
    try {
        const result = await request.query(
            'DELETE FROM dbo.TPersone WHERE IDPersona = @IDPersona'
        );
        if (result.rowsAffected[0] === 0) {
            throw createError('PERSON_NOT_FOUND');
        }
    } catch (error) {
        if (error.number === 547) {
            throw createError('PERSON_REFERENCED');
        }
        throw error;
    }
}

function mapDatabaseError(error) {
    if (error.number === 2601 || error.number === 2627) {
        return createError('DUPLICATE_PERSON');
    }
    if (error.number === 547) {
        return createError('INVALID_REFERENCE');
    }
    return error;
}

module.exports = {
    GetPersone,
    GetPersona,
    GetGestioneUtentiPermissions,
    GetPersonaAccount,
    SavePersonaAccount,
    CreatePersona,
    CreateCollaboratorInvitation,
    DeletePendingCollaboratorInvitation,
    HasPublicAccountForEmail,
    ActivateCollaboratorInvitation,
    UpdatePersona,
    DeletePersona,
    mapDatabaseError
};
