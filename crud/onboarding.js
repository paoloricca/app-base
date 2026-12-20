const sql = require('mssql');
const exception = require('../model/exception');
const connection = require('../config.db');

const isAdministratorSql = `
    EXISTS (
        SELECT 1
        FROM dbo.TProfiliUtenteRisorse AS Resource
        INNER JOIN dbo.TProfiliUtente AS Profile
            ON Profile.IDOwner = Resource.IDOwner
            AND Profile.IDGruppoOperativo = Resource.IDGruppoOperativo
            AND Profile.IDProfiloUtente = Resource.IDProfiloUtente
        INNER JOIN dbo.TGruppiOperativi AS OperatingGroup
            ON OperatingGroup.IDOwner = Resource.IDOwner
            AND OperatingGroup.IDGruppoOperativo = Resource.IDGruppoOperativo
        WHERE Resource.IDOwner = @IdAttore
          AND Resource.IDAccount = @IdAccount
          AND Profile.IsVisible = 1
          AND OperatingGroup.IsVisible = 1
          AND (
              UPPER(LTRIM(RTRIM(Profile.Descrizione))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
              OR UPPER(LTRIM(RTRIM(Profile.Text_IT))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
              OR UPPER(LTRIM(RTRIM(Profile.Text_GB))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
          )
          AND (
              UPPER(LTRIM(RTRIM(OperatingGroup.Descrizione))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
              OR UPPER(LTRIM(RTRIM(OperatingGroup.Text_IT))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
              OR UPPER(LTRIM(RTRIM(OperatingGroup.Text_GB))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
          )
    )
`;

function execute(query, inputs) {
    const sender = 'onboarding';
    return new Promise((resolve, reject) => {
        sql.connect(connection, function (connectionError, pool) {
            if (connectionError) {
                reject(new exception(sender, connectionError.message, connectionError.name, connectionError.stack));
                return;
            }

            const request = new sql.Request(pool);
            Object.keys(inputs || {}).forEach(function (name) {
                request.input(name, inputs[name].type, inputs[name].value);
            });
            request.query(query, function (queryError, result) {
                if (queryError) {
                    reject(new exception(sender, queryError.message, queryError.name, queryError.stack));
                    return;
                }
                resolve(result);
            });
        });
    });
}

function actorInputs(IdAttore, IdAccount) {
    return {
        IdAttore: { type: sql.Int, value: IdAttore },
        IdAccount: { type: sql.Int, value: IdAccount }
    };
}

async function getStatus(IdAttore, IdAccount) {
    const result = await execute(`
        SELECT
            CAST(1 AS BIT) AS OrganizationCompleted,
            CAST(CASE WHEN ${isAdministratorSql} THEN 1 ELSE 0 END AS BIT) AS IsAdministrator,
            CAST(CASE WHEN
                EXISTS (
                    SELECT 1
                    FROM dbo.TAttoriContratti AS Contract
                    INNER JOIN dbo.TAccount AS Account
                        ON Account.IDContratto = Contract.IDContratto
                    WHERE Contract.IDAttore = @IdAttore
                      AND Contract.IsVisible = 1
                      AND Account.IsVisible = 1
                      AND Account.IDAccount <> @IdAccount
                      AND NOT EXISTS (
                          SELECT 1
                          FROM dbo.TProfiliUtenteRisorse AS Resource
                          INNER JOIN dbo.TProfiliUtente AS Profile
                              ON Profile.IDOwner = Resource.IDOwner
                              AND Profile.IDGruppoOperativo = Resource.IDGruppoOperativo
                              AND Profile.IDProfiloUtente = Resource.IDProfiloUtente
                          INNER JOIN dbo.TGruppiOperativi AS OperatingGroup
                              ON OperatingGroup.IDOwner = Resource.IDOwner
                              AND OperatingGroup.IDGruppoOperativo = Resource.IDGruppoOperativo
                          WHERE Resource.IDOwner = @IdAttore
                            AND Resource.IDAccount = Account.IDAccount
                            AND Profile.IsVisible = 1
                            AND OperatingGroup.IsVisible = 1
                            AND UPPER(LTRIM(RTRIM(Profile.Descrizione))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
                            AND UPPER(LTRIM(RTRIM(OperatingGroup.Descrizione))) IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
                      )
                )
                OR EXISTS (
                    SELECT 1
                    FROM dbo.TProfiliUtenteRisorse AS Resource
                    INNER JOIN dbo.TProfiliUtente AS Profile
                        ON Profile.IDOwner = Resource.IDOwner
                        AND Profile.IDGruppoOperativo = Resource.IDGruppoOperativo
                        AND Profile.IDProfiloUtente = Resource.IDProfiloUtente
                    INNER JOIN dbo.TGruppiOperativi AS OperatingGroup
                        ON OperatingGroup.IDOwner = Resource.IDOwner
                        AND OperatingGroup.IDGruppoOperativo = Resource.IDGruppoOperativo
                    INNER JOIN dbo.TAccount AS Account
                        ON Account.IDAccount = Resource.IDAccount
                    INNER JOIN dbo.TAttoriContratti AS Contract
                        ON Contract.IDContratto = Account.IDContratto
                        AND Contract.IDAttore = Resource.IDOwner
                    WHERE Resource.IDOwner = @IdAttore
                      AND Resource.IDAccount <> @IdAccount
                      AND Account.IsVisible = 1
                      AND Contract.IsVisible = 1
                      AND Profile.IsVisible = 1
                      AND OperatingGroup.IsVisible = 1
                      AND UPPER(LTRIM(RTRIM(Profile.Descrizione))) NOT IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
                      AND UPPER(LTRIM(RTRIM(OperatingGroup.Descrizione))) NOT IN ('AMMINISTRATORE', 'ADMINISTRATOR', 'ADMIN')
                      AND EXISTS (
                          SELECT 1
                          FROM dbo.TProfiliUtenteAbilitazioni AS Permission
                          WHERE Permission.IDOwner = Resource.IDOwner
                            AND Permission.IDGruppoOperativo = Resource.IDGruppoOperativo
                            AND Permission.IDProfiloUtente = Resource.IDProfiloUtente
                      )
                )
            THEN 1 ELSE 0 END AS BIT) AS TeamCompleted,
            CAST(CASE WHEN EXISTS (
                SELECT 1
                FROM dbo.TProcessi AS Process
                INNER JOIN dbo.TModelli AS Model
                    ON Model.IDModello = Process.IDModello
                    AND Model.IDAttore = @IdAttore
                    AND Model.IsVisible = 1
                INNER JOIN dbo.TModelliVersioni AS ModelVersion
                    ON ModelVersion.IDVersione = Process.IDVersione
                    AND ModelVersion.IDModello = Process.IDModello
                INNER JOIN dbo.TWorkflow AS Workflow
                    ON Workflow.IDWorkflow = Process.IDWorkflow
                    AND Workflow.IDAttore = @IdAttore
                    AND Workflow.IsVisible = 1
                INNER JOIN dbo.TWorkflowVersioni AS WorkflowVersion
                    ON WorkflowVersion.IDVersioneWorkflow = Process.IDVersioneWorkflow
                    AND WorkflowVersion.IDWorkflow = Workflow.IDWorkflow
                    AND WorkflowVersion.IsVisible = 1
                WHERE Process.IsProcess = 1
                  AND Process.HasWorkflow = 1
                  AND Process.IDModello IS NOT NULL
                  AND Process.IDVersione IS NOT NULL
                  AND Process.IDWorkflow IS NOT NULL
                  AND Process.IDVersioneWorkflow IS NOT NULL
                  AND EXISTS (
                      SELECT 1
                      FROM dbo.TModelliClassi AS Class
                      INNER JOIN dbo.TModelliClassiAttributi AS Attribute
                          ON Attribute.IDClasse = Class.IDClasse
                      WHERE Class.IDVersione = ModelVersion.IDVersione
                        AND Class.IsVisible = 1
                        AND Class.Visibile = 1
                        AND Attribute.IsVisible = 1
                        AND Attribute.Visibile = 1
                  )
                  AND EXISTS (
                      SELECT 1
                      FROM dbo.TEventiTransizioni AS Node
                      WHERE Node.IDVersioneWorkflow = WorkflowVersion.IDVersioneWorkflow
                        AND Node.IsVisible = 1
                  )
            ) THEN 1 ELSE 0 END AS BIT) AS ProcessCompleted,
            CAST(CASE WHEN
                BrandingSkip = 1
                OR ImageLogo IS NOT NULL
                OR ISNULL(AppColor, '#135896') <> '#135896'
                OR ISNULL(AppColorLight, '#e8f1fa') <> '#e8f1fa'
            THEN 1 ELSE 0 END AS BIT) AS BrandingCompleted,
            CASE WHEN ImageLogo IS NULL THEN 0 ELSE 1 END AS HasLogo,
            AppColor,
            AppColorLight,
            BrandingSkip
        FROM dbo.TAttori
        WHERE IDAttore = @IdAttore;
    `, actorInputs(IdAttore, IdAccount));

    if (!result.recordset || result.recordset.length !== 1) {
        throw new exception('onboarding', 'The organization could not be found.', 'ActorNotFound', '');
    }

    const row = result.recordset[0];
    const steps = {
        organization: Boolean(row.OrganizationCompleted),
        team: Boolean(row.TeamCompleted),
        process: Boolean(row.ProcessCompleted),
        branding: Boolean(row.BrandingCompleted)
    };
    return {
        isAdministrator: Boolean(row.IsAdministrator),
        steps,
        completed: Object.keys(steps).filter(key => steps[key]).length,
        branding: {
            logo: row.HasLogo ? '/onboarding/branding/logo' : '',
            hasLogo: Boolean(row.HasLogo),
            primaryColor: row.AppColor || '#135896',
            lightColor: row.AppColorLight || '#e8f1fa',
            skipped: Boolean(row.BrandingSkip)
        }
    };
}

async function updateBranding(IdAttore, IdAccount, values) {
    await execute(`
        UPDATE dbo.TAttori
        SET ImageLogo = CASE WHEN @ReplaceLogo = 1 THEN @ImageLogo ELSE ImageLogo END,
            AppColor = @AppColor,
            AppColorLight = @AppColorLight
        WHERE IDAttore = @IdAttore
          AND ${isAdministratorSql};
        IF @@ROWCOUNT <> 1
        BEGIN
            ;THROW 51000, 'Organization branding could not be updated for this account.', 1;
        END;
    `, {
        ...actorInputs(IdAttore, IdAccount),
        ReplaceLogo: { type: sql.Bit, value: Buffer.isBuffer(values.logo) },
        ImageLogo: { type: sql.VarBinary(sql.MAX), value: values.logo || null },
        AppColor: { type: sql.VarChar(7), value: values.primaryColor },
        AppColorLight: { type: sql.VarChar(7), value: values.lightColor }
    });
}

function getImageMimeType(image) {
    if (!Buffer.isBuffer(image)) {
        throw new exception('onboarding', 'The organization logo is not stored as image data.', 'InvalidLogoData', '');
    }
    if (image.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) {
        return 'image/png';
    }
    if (image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff) {
        return 'image/jpeg';
    }
    if (['GIF87a', 'GIF89a'].includes(image.subarray(0, 6).toString('ascii'))) {
        return 'image/gif';
    }
    if (image.subarray(0, 4).toString('ascii') === 'RIFF' &&
        image.subarray(8, 12).toString('ascii') === 'WEBP') {
        return 'image/webp';
    }
    throw new exception('onboarding', 'The stored logo format is not supported.', 'InvalidLogoFormat', '');
}

async function getLogo(IdAttore) {
    const result = await execute(`
        SELECT ImageLogo
        FROM dbo.TAttori
        WHERE IDAttore = @IdAttore
          AND ImageLogo IS NOT NULL;
    `, {
        IdAttore: { type: sql.Int, value: IdAttore }
    });
    if (!result.recordset || result.recordset.length !== 1) {
        return null;
    }
    const image = result.recordset[0].ImageLogo;
    return {
        image,
        mimeType: getImageMimeType(image)
    };
}

async function skipBranding(IdAttore, IdAccount) {
    await execute(`
        UPDATE dbo.TAttori
        SET BrandingSkip = 1
        WHERE IDAttore = @IdAttore
          AND ${isAdministratorSql};
        IF @@ROWCOUNT <> 1
        BEGIN
            ;THROW 51000, 'Organization branding could not be skipped for this account.', 1;
        END;
    `, actorInputs(IdAttore, IdAccount));
}

async function installIso9001Template(IdAttore, IdAccount, createSample) {
    const result = await execute(`
        EXEC dbo.SP_INSTALL_TEMPLATE_ISO9001
            @IDOwner = @IdAttore,
            @IDAccountAdmin = @IdAccount;

        IF @CreateSample = 1
        BEGIN
            EXEC dbo.SP_CREATE_SAMPLE_INSTANCE_ISO9001
                @IDOwner = @IdAttore,
                @IDAccountAdmin = @IdAccount;
        END;
    `, {
        ...actorInputs(IdAttore, IdAccount),
        CreateSample: { type: sql.Bit, value: createSample ? 1 : 0 }
    });

    const recordsets = result && Array.isArray(result.recordsets)
        ? result.recordsets
        : (result && result.recordset ? [result.recordset] : []);
    for (const rows of recordsets) {
        const processRow = (rows || []).find(row => row && row.IDProcessoModulo);
        if (processRow) {
            const processId = Number(processRow.IDProcessoModulo);
            if (Number.isSafeInteger(processId) && processId > 0) {
                return processId;
            }
        }
    }
    throw new Error('The installed ISO 9001 process ID was not returned.');
}

module.exports = {
    getLogo,
    getStatus,
    installIso9001Template,
    skipBranding,
    updateBranding
};
