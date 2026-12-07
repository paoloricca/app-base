const express = require('express');
var exception = require('../model/exception');
const sql = require('mssql/msnodesqlv8');
const config = require('../utils/config')
var connection = require('../config.db');

function GetProfiliUtente(myRequest) {
    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdGruppoOperativo = myRequest.IdGruppoOperativo;
    var myLanguageContext = myRequest.LanguageContext;
    var myOffsetRows = myRequest.OffsetRows;
    var myNextRows = myRequest.NextRows;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var request = new sql.Request();

                    request.input('IdGruppoOperativo', sql.Int, parseInt(myIdGruppoOperativo));
                    request.input('LanguageContext', sql.NVarChar(2), myLanguageContext);
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_GET_PROFILI_UTENTE", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                var myResponse = JSON.stringify(response);
                                if (JSON.parse(myResponse).recordset.length > 0) {
                                    var resultData = JSON.parse(myResponse).recordset;
                                    resolve(JSON.stringify(resultData));

                                } else {
                                    resolve(JSON.stringify(""));
                                }
                            } else {
                                reject(
                                    new exception(sender, JSON.parse(JSON.stringify(response.output)).Status, null, null)
                                );
                            }
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function GetProfiloUtente(myRequest) {
    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdProfiloUtente = myRequest.IdProfiloUtente;
    var myLanguageContext = myRequest.LanguageContext;
    var myOffsetRows = myRequest.OffsetRows;
    var myNextRows = myRequest.NextRows;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var request = new sql.Request();
                    request.query("SELECT * FROM VW_PROFILO_UTENTE Where IDProfiloUtente = " + myIdProfiloUtente, function (err, response) {
                        if (err) {
                            reject(
                                JSON.stringify(new exception(sender, err.message, err.name, err.stack))
                            );
                        } else {
                            /* response.params:
                                recordsets,
                                output,
                                rowsAffected
                            */
                            var myResponse = JSON.stringify(response);

                            if (JSON.parse(myResponse).recordset.length > 0) {

                                var resultData = JSON.parse(myResponse).recordset;

                                resolve(JSON.stringify(resultData));

                            } else {
                                resolve(JSON.stringify(""));
                            }
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function DeleteProfiloUtente(myRequest) {

    const sender = arguments.callee.name;

    //console.log(myRequest);

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdProfiloUtente = myRequest.IdProfiloUtente;
    var myLanguageContext = myRequest.LanguageContext;
    var myOffsetRows = myRequest.OffsetRows;
    var myNextRows = myRequest.NextRows;
    var myBody = myRequest.RequestBody;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {

                    var request = new sql.Request();

                    request.input('IdProfiloUtente', sql.Int, parseInt(myIdProfiloUtente));
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_DELETE_ProfiloUtente", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                resolve(JSON.stringify('OK'));
                            } else {
                                reject(
                                    new exception(sender, JSON.parse(JSON.stringify(response.output)).Status, null, null)
                                );
                            }
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function PostProfiloUtente(myRequest) {

    const sender = arguments.callee.name;

    //console.log(myRequest);

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdGruppoOperativo = myRequest.IdGruppoOperativo;
    var myLanguageContext = myRequest.LanguageContext;
    var myOffsetRows = myRequest.OffsetRows;
    var myNextRows = myRequest.NextRows;
    var myBody = myRequest.RequestBody;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {

                    var request = new sql.Request();

                    request.input('IdOwner', sql.Int, parseInt(myIdAttore));
                    request.input('IdGruppoOperativo', sql.Int, parseInt(myIdGruppoOperativo));
                    request.input('Text_IT', sql.NVarChar(500), myBody.Text_IT);
                    request.input('Text_GB', sql.NVarChar(500), myBody.Text_GB);
                    request.input('IsPublic', sql.Bit, (myBody.IsPublic === "true"));
                    request.input('IsVisible', sql.Bit, (myBody.IsVisible === "true"));
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_POST_PROFILO_UTENTE", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                resolve(JSON.stringify('OK'));
                            } else {
                                reject(
                                    new exception(sender, JSON.parse(JSON.stringify(response.output)).Status, null, null)
                                );
                            }
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function PutProfiloUtente(myRequest) {

    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdProfiloUtente = myRequest.IdProfiloUtente;
    var myLanguageContext = myRequest.LanguageContext;
    var myOffsetRows = myRequest.OffsetRows;
    var myNextRows = myRequest.NextRows;
    var myBody = myRequest.RequestBody;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {

                    var request = new sql.Request();

                    request.input('IdProfiloUtente', sql.Int, parseInt(myIdProfiloUtente));
                    request.input('Text_IT', sql.NVarChar(500), myBody.Text_IT);
                    request.input('Text_GB', sql.NVarChar(500), myBody.Text_GB);
                    request.input('IsPublic', sql.Bit, (myBody.IsPublic === "true"));
                    request.input('IsVisible', sql.Bit, (myBody.IsVisible === "true"));
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_PUT_PROFILO_UTENTE", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                resolve(JSON.stringify("OK"));
                            } else {
                                reject(
                                    new exception(sender, JSON.parse(JSON.stringify(response.output)).Status, null, null)
                                );
                            }
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function PostProfiliUtenteRisorseList(myRequest) {
    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdProfiloUtente = myRequest.IdProfiloUtente;
    var pageIndex = Number(myRequest.OffsetRows);
    var pageSize = Number(myRequest.NextRows);
    if (!Number.isSafeInteger(pageIndex) || pageIndex < 1 ||
        !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
        return Promise.reject(new exception(sender, 'Invalid pagination parameters.', 'INVALID_INPUT', ''));
    }

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var request = new sql.Request();

                    request.input('IdOwner', sql.Int, parseInt(myIdAttore));
                    request.input('IdProfiloUtente', sql.Int, parseInt(myIdProfiloUtente));
                    request.input('OffsetRows', sql.Int, (pageIndex - 1) * pageSize);
                    request.input('NextRows', sql.Int, pageSize);
                    request.query(`
                            ;WITH ProfileResources AS (
                                SELECT
                                    account.IDAccount,
                                    CASE
                                        WHEN NULLIF(LTRIM(RTRIM(person.Nome)), '') IS NOT NULL
                                         AND NULLIF(LTRIM(RTRIM(person.Cognome)), '') IS NOT NULL
                                        THEN LTRIM(RTRIM(person.Nome)) + ' ' + LTRIM(RTRIM(person.Cognome))
                                        ELSE account.Username
                                    END AS Nominativo,
                                    resource.IsDefault,
                                    account.IsPublic,
                                    ROW_NUMBER() OVER (
                                        ORDER BY person.Nome, person.Cognome, account.Username, account.IDAccount
                                    ) AS RowNumber,
                                    COUNT(*) OVER() AS TotalRecord
                                FROM dbo.TProfiliUtenteRisorse resource
                                INNER JOIN dbo.TProfiliUtente profile
                                    ON profile.IDOwner = resource.IDOwner
                                    AND profile.IDGruppoOperativo = resource.IDGruppoOperativo
                                    AND profile.IDProfiloUtente = resource.IDProfiloUtente
                                INNER JOIN dbo.TAccount account
                                    ON account.IDAccount = resource.IDAccount
                                LEFT JOIN dbo.TAttoriContratti contract
                                    ON contract.IDContratto = account.IDContratto
                                    AND contract.IDAttore = resource.IDOwner
                                LEFT JOIN dbo.TPersone person
                                    ON person.IDPersona = contract.IDPersona
                                WHERE resource.IDOwner = @IdOwner
                                  AND resource.IDProfiloUtente = @IdProfiloUtente
                            )
                            SELECT IDAccount, Nominativo, IsDefault, IsPublic, TotalRecord
                            FROM ProfileResources
                            WHERE RowNumber > @OffsetRows
                              AND RowNumber <= @OffsetRows + @NextRows
                            ORDER BY RowNumber
                    `, function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                                resolve(JSON.stringify(response.recordset));
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function PostProfiloUtenteRisorsa(myRequest) {

    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdGruppoOperativo = myRequest.IdGruppoOperativo;
    var myIdProfiloUtente = myRequest.IdProfiloUtente;
    var myLanguageContext = myRequest.LanguageContext;

    //console.log("myIdAttore : " + myIdAttore);
    //console.log("myIdAccount : " + myIdAccount);
    //console.log("myIdGruppoOperativo : " + myIdGruppoOperativo);
    //console.log("myIdAttore : " + myIdAttore);
    //console.log("myIDProfiloUtente : " + myIdProfiloUtente);
    //console.log("myLanguageContext : " + myLanguageContext);

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {

                    var request = new sql.Request();

                    request.input('IdOwner', sql.Int, parseInt(myIdAttore));
                    request.input('IdGruppoOperativo', sql.Int, parseInt(myIdGruppoOperativo));
                    request.input('IdProfiloUtente', sql.Int, parseInt(myIdProfiloUtente));
                    request.input('IdAccount', sql.Int, parseInt(myIdAccount));
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_POST_PROFILO_UTENTE_RISORSA", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                resolve(JSON.stringify("OK"));
                            } else {
                                reject(
                                    new exception(sender, JSON.parse(JSON.stringify(response.output)).Status, null, null)
                                );
                            }
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function PostProfiloUtenteSetDafault(myRequest) {

    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdGruppoOperativo = myRequest.IdGruppoOperativo;
    var myIdProfiloUtente = myRequest.IdProfiloUtente;
    var myLanguageContext = myRequest.LanguageContext;
    var myIsDefault = myRequest.IsDefault;

    //console.log("myIdAttore : " + myIdAttore);
    //console.log("myIdAccount : " + myIdAccount);
    //console.log("myIdGruppoOperativo : " + myIdGruppoOperativo);
    //console.log("myIDProfiloUtente : " + myIdProfiloUtente);
    //console.log("myIsDefault : " + myIsDefault);
    //console.log("myLanguageContext : " + myLanguageContext);

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {

                    var request = new sql.Request();

                    request.input('IdProfiloUtente', sql.Int, parseInt(myIdProfiloUtente));
                    request.input('IdAccount', sql.Int, parseInt(myIdAccount));
                    request.input('IsDefault', sql.Bit, (myIsDefault === "true"));
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_POST_PROFILO_SET_DEFAULT", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                resolve(JSON.stringify("OK"));
                            } else {
                                reject(
                                    new exception(sender, JSON.parse(JSON.stringify(response.output)).Status, null, null)
                                );
                            }
                        }
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}
function DeleteProfiloUtenteRisorsa(myRequest) {

    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdGruppoOperativo = myRequest.IdGruppoOperativo;
    var myIdProfiloUtente = myRequest.IdProfiloUtente;
    var myLanguageContext = myRequest.LanguageContext;

    //console.log("myIdAttore : " + myIdAttore);
    //console.log("myIdAccount : " + myIdAccount);
    //console.log("myIdGruppoOperativo : " + myIdGruppoOperativo);
    //console.log("myIdAttore : " + myIdAttore);
    //console.log("myIDProfiloUtente : " + myIdProfiloUtente);
    //console.log("myLanguageContext : " + myLanguageContext);

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var pendingRequest = new sql.Request();
                    pendingRequest.input('IdOwner', sql.Int, parseInt(myIdAttore));
                    pendingRequest.input('IdGruppoOperativo', sql.Int, parseInt(myIdGruppoOperativo));
                    pendingRequest.input('IdProfiloUtente', sql.Int, parseInt(myIdProfiloUtente));
                    pendingRequest.input('IdAccount', sql.Int, parseInt(myIdAccount));
                    pendingRequest.query(`
                        SELECT account.IsPublic
                        FROM dbo.TProfiliUtenteRisorse resource
                        INNER JOIN dbo.TAccount account
                            ON account.IDAccount = resource.IDAccount
                        WHERE resource.IDOwner = @IdOwner
                          AND resource.IDGruppoOperativo = @IdGruppoOperativo
                          AND resource.IDProfiloUtente = @IdProfiloUtente
                          AND resource.IDAccount = @IdAccount
                    `, function (checkError, checkResponse) {
                        if (checkError) {
                            reject(new exception(sender, checkError.message, checkError.name, checkError.stack));
                            return;
                        }
                        if (checkResponse.recordset.length
                            && !checkResponse.recordset[0].IsPublic) {
                            reject(new exception(
                                sender,
                                'Il collaboratore può essere scollegato solo dopo aver confermato l’invito.',
                                'PendingCollaboratorInvitation',
                                ''
                            ));
                            return;
                        }

                        var request = new sql.Request();

                        request.input('IdOwner', sql.Int, parseInt(myIdAttore));
                        request.input('IdGruppoOperativo', sql.Int, parseInt(myIdGruppoOperativo));
                        request.input('IdProfiloUtente', sql.Int, parseInt(myIdProfiloUtente));
                        request.input('IdAccount', sql.Int, parseInt(myIdAccount));
                        request.output('Status', sql.NVarChar(500))

                        request.execute("SP_DELETE_PROFILO_UTENTE_RISORSA", function (err, response) {
                            if (err) {
                                reject(
                                    new exception(sender, err.message, err.name, err.stack)
                                );
                            } else {
                                if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                    resolve(JSON.stringify("OK"));
                                } else {
                                    reject(
                                        new exception(sender, JSON.parse(JSON.stringify(response.output)).Status, null, null)
                                    );
                                }
                            }
                        });
                    });
                }
            })
        }
        catch (err) {
            reject(JSON.stringify(
                new exception(sender, err.message, err.name, err.stack))
            );
        }
    });
    return customPromise
}

module.exports = {
    GetProfiliUtente,
    GetProfiloUtente,
    PutProfiloUtente,
    PostProfiloUtente,
    DeleteProfiloUtente,
    PostProfiliUtenteRisorseList,
    PostProfiloUtenteSetDafault,
    PostProfiloUtenteRisorsa,
    DeleteProfiloUtenteRisorsa
}
