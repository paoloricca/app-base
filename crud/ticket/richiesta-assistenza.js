const express = require('express');
var exception = require('../../model/exception');
const sql = require('mssql');
const withSqlTransaction = require('../sql-transaction');
const config = require('../../utils/config')
var connection = require('../../config.db');
const business = require('../../crud/business');

function GetRichiesteAssistenza(myRequest) {
    const sender = arguments.callee.name;

    var myIdAttore = myRequest.IdAttore;
    var myIdAccount = myRequest.IdAccount;
    var myIdWorkedOn = myRequest.IdWorkedOn;
    var myLanguageContext = myRequest.LanguageContext;
    var myOffsetRows = myRequest.OffsetRows;
    var myNextRows = myRequest.NextRows;
    var myFilter = myRequest.Filter;

    const customPromise = new Promise((resolve, reject) => {
        try {
            sql.connect(connection, function (err) {
                if (err) {
                    reject(JSON.stringify(
                        new exception(sender, err.message, err.name, err.stack))
                    );
                } else {
                    var request = new sql.Request();
                    if (myIdWorkedOn != '') {
                        request.input('IdWorkedOn', sql.Int, myIdWorkedOn);
                    }
                    request.input('IDIstanziatore', sql.Int, myIdAccount);
                    request.input('LanguageContext', sql.NVarChar(2), myLanguageContext);
                    request.input('OffsetRows', sql.Int, parseInt(myOffsetRows));
                    request.input('NextRows', sql.Int, parseInt(myNextRows));
                    request.input('Filter', sql.NVarChar(sql.MAX), myFilter);
                    request.output('Status', sql.NVarChar(500))

                    request.execute("SP_GET_RICHIESTE_ASSISTENZA_LIST", function (err, response) {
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
                                    var resultDashboard = JSON.stringify(response.recordsets[2]);

                                    //console.log("resultData: " + resultData);
                                    //console.log("TotalRecord: " + TotalRecord);

                                    resolve(
                                        {
                                            TotalRecord: TotalRecord,
                                            resultdata: resultData,
                                            resultDashboard: resultDashboard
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
function DeleteRichiestaAssistenza(myRequest) {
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
function PostRichiestaAssistenza(myRequest) {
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

module.exports = {
    GetRichiesteAssistenza,
    DeleteRichiestaAssistenza,
    PostRichiestaAssistenza,
}
