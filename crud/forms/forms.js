const express = require('express');
var exception = require('../../model/exception');
const sql = require('mssql');
const withSqlTransaction = require('../sql-transaction');
const config = require('../../utils/config')
var connection = require('../../config.db');
const business = require('../../crud/business');

function GetFormsVersion(myRequest) {

    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdModello = myRequest.IDModello
    var myLanguageContext = myRequest.LanguageContext;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var request = new sql.Request();

                    request.input('IDModello', sql.Int, myIdModello);
                    request.input('LanguageContext', sql.NVarChar(2), myLanguageContext);
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_GET_FORMS_VERSION", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {

                                var myResponse = JSON.stringify(response);

                                if (JSON.parse(myResponse).recordsets.length > 0) {

                                    var resultData = JSON.stringify(response.recordsets[0]);

                                    resolve(
                                        {
                                            resultdata: resultData,
                                        }
                                    );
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
function CreateFormsVersion(IDModello, copyFromPreviousVersion) {
    const sender = arguments.callee.name;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err, conn) {
                if (err) {
                    reject(JSON.stringify(new exception(sender, err.message, err.name, err.stack)));
                    return;
                }

                var request = new sql.Request(conn);
                request.input('IDModello', sql.Int, IDModello);
                request.input('CopyFromPreviousVersion', sql.Bit, copyFromPreviousVersion === true);
                request.execute('dbo.SP_POST_FORMS_VERSION', function (queryError, result) {
                    if (queryError) {
                        reject(JSON.stringify(new exception(sender, queryError.message, queryError.name, queryError.stack)));
                    } else {
                        resolve(result.recordset[0]);
                    }
                });
            });
        }
        catch (err) {
            reject(JSON.stringify(new exception(sender, err.message, err.name, err.stack)));
        }
    });
    return customPromise;
}
function DeleteFormsVersion(IDVersione) {
    const sender = arguments.callee.name;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err, conn) {
                if (err) {
                    reject(JSON.stringify(new exception(sender, err.message, err.name, err.stack)));
                    return;
                }

                var request = new sql.Request(conn);
                request.input('IDVersione', sql.Int, IDVersione);
                request.execute('dbo.SP_DELETE_FORMS_VERSION', function (queryError) {
                    if (queryError) {
                        reject(JSON.stringify(new exception(sender, queryError.message, queryError.name, queryError.stack)));
                    } else {
                        resolve(true);
                    }
                });
            });
        }
        catch (err) {
            reject(JSON.stringify(new exception(sender, err.message, err.name, err.stack)));
        }
    });
    return customPromise;
}
function GetForms(myRequest) {
    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myLanguageContext = myRequest.LanguageContext;
    var myOffsetRows = myRequest.OffsetRows;
    var myNextRows = myRequest.NextRows;
    var myFilter = myRequest.Filter || '';
    myIdAttore = Number(myIdAttore);

    if (!Number.isInteger(myIdAttore) || myIdAttore <= 0) {
        return Promise.reject(JSON.stringify(
            new exception(sender, 'Invalid actor ID', 'ValidationError', '')
        ));
    }

    myFilter += ' AND IDAttore = ' + myIdAttore;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var request = new sql.Request();

                    request.input('IDIstanziatore', sql.Int, myIdAccount);
                    request.input('LanguageContext', sql.NVarChar(2), myLanguageContext);
                    request.input('OffsetRows', sql.Int, parseInt(myOffsetRows));
                    request.input('NextRows', sql.Int, parseInt(myNextRows));
                    request.input('Filter', sql.NVarChar(sql.MAX), myFilter);
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_GET_FORMS_LIST", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            //console.log("response: " + JSON.stringify(response));
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                var myResponse = JSON.stringify(response);

                                if (JSON.parse(myResponse).recordsets.length > 0) {
                                    //console.log(JSON.parse(myResponse).recordsets[0]);

                                    var resultData = JSON.stringify(response.recordsets[0]);
                                    var TotalRecord = JSON.parse(JSON.stringify(response.recordsets[1]))[0].TotalRecord;

                                    //console.log("resultData: " + resultData);
                                    //console.log("TotalRecord: " + TotalRecord);

                                    resolve(
                                        {
                                            TotalRecord: TotalRecord,
                                            resultdata: resultData,
                                        }
                                    );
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
function DeleteForms(myRequest) {
    const sender = arguments.callee.name;
    return withSqlTransaction(sql, connection, async transaction => {
        await business.DeleteIdModelloIstanza(
            myRequest.IDModelloIstanza,
            myRequest.IdAccount,
            sql,
            transaction
        );
        await business.DeleteProcessRecord(
            myRequest.IDProcesso,
            myRequest.IDRecord,
            myRequest.IdAccount,
            sql,
            transaction
        );
        return JSON.stringify("OK");
    }).catch(err => {
        throw JSON.stringify(new exception(sender, err.message || String(err), err.name, err.stack));
    });
}
function DeleteForm(myRequest) {
    const modelId = Number(myRequest.IDModello);
    const actorId = Number(myRequest.IdAttore);
    if (!Number.isSafeInteger(modelId) || modelId <= 0 ||
        !Number.isSafeInteger(actorId) || actorId <= 0) {
        const error = new Error('Invalid form or actor ID.');
        error.code = 'INVALID_FORM_ID';
        return Promise.reject(error);
    }

    return withSqlTransaction(sql, connection, async transaction => {
        const model = await new sql.Request(transaction)
            .input('IDModello', sql.Int, modelId)
            .input('IDAttore', sql.Int, actorId)
            .query(
                `SELECT IDModello
                 FROM dbo.TModelli WITH (UPDLOCK, HOLDLOCK)
                 WHERE IDModello = @IDModello
                   AND IDAttore = @IDAttore
                   AND IsVisible = 1`
            );
        if (!model.recordset.length) {
            const error = new Error('The form does not exist or is not owned by this organization.');
            error.code = 'FORM_NOT_FOUND';
            throw error;
        }

        const references = await new sql.Request(transaction)
            .input('IDModello', sql.Int, modelId)
            .query(
                `IF EXISTS (
                     SELECT 1
                     FROM dbo.TProcessi WITH (UPDLOCK, HOLDLOCK)
                     WHERE IDModello = @IDModello
                        OR IDVersione IN (
                            SELECT IDVersione
                            FROM dbo.TModelliVersioni
                            WHERE IDModello = @IDModello
                        )
                 )
                 OR EXISTS (
                     SELECT 1
                     FROM dbo.TModelliIstanze AS Instance WITH (UPDLOCK, HOLDLOCK)
                     INNER JOIN dbo.TModelliVersioni AS Version
                         ON Version.IDVersione = Instance.IDVersione
                     WHERE Version.IDModello = @IDModello
                 )
                 OR EXISTS (
                     SELECT 1
                     FROM dbo.TModelliProdottiClassi AS ProductClass WITH (UPDLOCK, HOLDLOCK)
                     WHERE ProductClass.IDVersione IN (
                         SELECT IDVersione
                         FROM dbo.TModelliVersioni
                         WHERE IDModello = @IDModello
                     )
                        OR ProductClass.IDVersioneValutazione IN (
                            SELECT IDVersione
                            FROM dbo.TModelliVersioni
                            WHERE IDModello = @IDModello
                        )
                 )
                     SELECT 1 AS IsInUse;
                 ELSE
                     SELECT 0 AS IsInUse;`
            );
        if (references.recordset[0].IsInUse) {
            const error = new Error('The form is used by processes or instances.');
            error.code = 'FORM_IN_USE';
            throw error;
        }

        const versions = await new sql.Request(transaction)
            .input('IDModello', sql.Int, modelId)
            .query(
                `SELECT IDVersione
                 FROM dbo.TModelliVersioni WITH (UPDLOCK, HOLDLOCK)
                 WHERE IDModello = @IDModello
                 ORDER BY IDVersione`
            );
        for (const version of versions.recordset) {
            await new sql.Request(transaction)
                .input('IDVersione', sql.Int, version.IDVersione)
                .execute('dbo.SP_DELETE_FORMS_VERSION');
        }

        const deletedModel = await new sql.Request(transaction)
            .input('IDModello', sql.Int, modelId)
            .input('IDAttore', sql.Int, actorId)
            .query(
                `DELETE FROM dbo.TModelli
                 WHERE IDModello = @IDModello
                   AND IDAttore = @IDAttore
                   AND IsVisible = 1`
            );
        if (deletedModel.rowsAffected[0] !== 1) {
            const error = new Error('The form could not be deleted.');
            error.code = 'FORM_NOT_FOUND';
            throw error;
        }
    });
}
function PostForms(myRequest) {
    const sender = arguments.callee.name;
    return withSqlTransaction(sql, connection, async transaction => {
        const check = await new sql.Request(transaction)
            .input('IDModelloIstanza', sql.Int, myRequest.IDModelloIstanza)
            .query(
                'SELECT COUNT(*) AS CheckRichiestaAssistenza FROM dbo.TRichiesteAssistenza ' +
                'WHERE IDModelloIstanza = @IDModelloIstanza'
            );

        if (check.recordset[0].CheckRichiestaAssistenza === 0) {
            const insert = await new sql.Request(transaction)
                .input('IDModelloIstanza', sql.Int, myRequest.IDModelloIstanza)
                .input('IdAccount', sql.Int, myRequest.IdAccount)
                .query(
                    'INSERT INTO TRichiesteAssistenza (IDModelloIstanza, IDIstanziatore) ' +
                    'OUTPUT INSERTED.IDRichiestaAssistenza VALUES (@IDModelloIstanza, @IdAccount)'
                );
            const idRecord = insert.recordset[0].IDRichiestaAssistenza;
            const idNode = await business.GetStartNode(
                myRequest.IDProcesso,
                myRequest.IdAttore,
                myRequest.LanguageContext,
                sql,
                transaction
            );
            const owner = await business.GetOwner(idNode, idRecord, myRequest.IdAccount, sql, transaction);
            const editors = await business.GetEditors(
                myRequest.IDProcesso,
                idNode,
                myRequest.IdAccount,
                sql,
                transaction
            );
            await business.PutFlowAccess(
                idRecord,
                idNode,
                owner,
                editors,
                myRequest.IdAccount,
                null,
                sql,
                transaction
            );
        }

        return JSON.stringify("OK");
    }).catch(err => {
        throw JSON.stringify(new exception(sender, err.message || String(err), err.name, err.stack));
    });
}
function PostModel(myRequest) {

    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myLanguageContext = myRequest.LanguageContext;
    var myRequestBody = JSON.stringify(myRequest.RequestBody);

    console.log('myIdAttore: ' + myIdAttore);
    console.log('myIdAccount: ' + myIdAccount);
    console.log('myLanguageContext: ' + myLanguageContext);
    console.log('myRequestBody: ' + myRequestBody);

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var request = new sql.Request();

                    request.input('IDCliente', sql.Int, parseInt(myIdAttore));
                    request.input('IDIstanziatore', sql.Int, myIdAccount);
                    request.input('LanguageContext', sql.NVarChar(2), myLanguageContext);
                    request.input('RequestBody', sql.NVarChar(sql.MAX), myRequestBody);
                    request.output('Status', sql.NVarChar(500));

                    request.execute("SP_POST_MODEL", function (err, response) {
                        if (err) {
                            reject(
                                new exception(sender, err.message, err.name, err.stack)
                            );
                        } else {
                            if (JSON.parse(JSON.stringify(response.output)).Status == 'OK') {
                                resolve("OK");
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
module.exports = {
    GetForms,
    GetFormsVersion,
    CreateFormsVersion,
    DeleteFormsVersion,
    DeleteForm,
    DeleteForms,
    PostForms,
    PostModel,
}
