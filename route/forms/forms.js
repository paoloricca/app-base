const express = require('express');
const forms = express.Router();
const bodyParser = require('body-parser');
var requestForms = require('../../model/forms/request-forms.js');
var requestFormsVersion = require('../../model/forms/request-forms-version.js');
var requestBase = require('../../model/request-base.js');
// var postRichiestaAssistenza = require('../../model/ticket/post-richiesta-assistenza');
// var deleteRichiestaAssistenza = require('../../model/ticket/delete-richiesta-assistenza');
var response = require('../../model/response');
const crud = require('../../crud/forms/forms.js');
const classOrigin = require('../../crud/forms/class-origin.js');
const breadcrumb = require('../../crud/breadcrumb.js');
const fs = require('fs');
const path = require('path');
const sessionUtil = require('../../utils/session')
const session = require('express-session');

function handleClassOriginRequest(req, res, action) {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }

    res.set('Access-Control-Allow-Origin', '*');
    Promise.resolve()
        .then(() => action(req.session.user))
        .then(data => res.status(200).json(new response('OK', data, null)))
        .catch(error => res.status(200).json(new response('ERR', null, {
            message: error && error.message ? error.message : String(error)
        })));
}

forms.get('/forms-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../../controller/forms/forms.js');
    res.sendFile(filePath);
});
forms.get('/control-processi-action-button-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../../controls/ux/control.ux.action.button.js');
    res.sendFile(filePath);
});
forms.get('/control-processi-filter-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../../controls/ux/control.ux.processi.filter.js');
    res.sendFile(filePath);
});
forms.get('/utility-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../../utils/utility.js');
    res.sendFile(filePath);
});
forms.get('/model-class-origin/:IDClasse', function (req, res) {
    handleClassOriginRequest(req, res, user =>
        classOrigin.getClassOrigin(user.IdAttore, req.params.IDClasse, user.LanguageContext)
    );
});
forms.post('/model-class-origin/:IDClasse/test-connection', function (req, res) {
    handleClassOriginRequest(req, res, async user => {
        await classOrigin.getClassOrigin(user.IdAttore, req.params.IDClasse, user.LanguageContext);
        return classOrigin.testConnection(req.body.Connessione);
    });
});
forms.post('/model-class-origin/:IDClasse/query-columns', function (req, res) {
    handleClassOriginRequest(req, res, async user => {
        await classOrigin.getClassOrigin(user.IdAttore, req.params.IDClasse, user.LanguageContext);
        return classOrigin.getQueryColumns(req.body.Connessione, req.body.TestoOrigine);
    });
});
forms.post('/model-class-origin/:IDClasse', function (req, res) {
    handleClassOriginRequest(req, res, user =>
        classOrigin.saveClassOrigin(user.IdAttore, req.params.IDClasse, req.body)
    );
});
forms.get('/model-class-origin/:IDClasse/conditions', function (req, res) {
    handleClassOriginRequest(req, res, async user => {
        const config = await classOrigin.getClassOriginConditions(
            user.IdAttore, req.params.IDClasse, user.LanguageContext
        );
        return { fields: config.fields, conditions: config.conditions };
    });
});
forms.post('/model-class-origin/:IDClasse/conditions', function (req, res) {
    handleClassOriginRequest(req, res, user =>
        classOrigin.saveClassOriginConditions(
            user.IdAttore, req.params.IDClasse, user.LanguageContext, req.body.conditions
        )
    );
});
forms.delete('/model-class-origin/:IDClasse', function (req, res) {
    handleClassOriginRequest(req, res, user =>
        classOrigin.deleteClassOrigin(user.IdAttore, req.params.IDClasse)
    );
});
forms.post('/forms-version', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');
        var myRequest = new requestFormsVersion(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.body.IDModello,
            req.session.user.LanguageContext,
        );
        crud.GetFormsVersion(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.stringify(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
});
forms.post('/post-forms-version', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');

        var IDModello = Number(req.body.IDModello);
        if (!Number.isSafeInteger(IDModello) || IDModello <= 0) {
            return res.status(200).json(new response('ERR', null, { message: 'IDModello non valido' }));
        }

        crud.CreateFormsVersion(IDModello, req.body.copyFromPreviousVersion === 'true' || req.body.copyFromPreviousVersion === true).then(createdVersion => {
            res.status(200).json(new response('OK', JSON.stringify(createdVersion), null));
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        });
    }
});
forms.delete('/forms-version/:IDVersione', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');

        var IDVersione = Number(req.params.IDVersione);
        if (!Number.isSafeInteger(IDVersione) || IDVersione <= 0) {
            return res.status(200).json(new response('ERR', null, { message: 'IDVersione non valido' }));
        }

        crud.DeleteFormsVersion(IDVersione).then(() => {
            res.status(200).json(new response('OK', null, null));
        }).catch(err => {
            var message = err && err.message ? err.message : err;
            try {
                var parsedError = JSON.parse(message);
                message = parsedError.message || message;
            } catch (parseError) { }

            if (typeof message === 'string' && message.indexOf('Impossibile eliminare la versione:') === 0) {
                var processMessagesByLanguage = {
                    IT: 'Impossibile eliminare la versione: è utilizzata da uno o più processi.',
                    GB: 'The version cannot be deleted because it is used by one or more processes.',
                    ES: 'No se puede eliminar la versión porque la utilizan uno o más procesos.',
                    CN: '无法删除此版本：它正被一个或多个流程使用。'
                };
                var messagesByLanguage = {
                    IT: 'Impossibile eliminare la versione: esistono istanze o associazioni collegate.',
                    GB: 'The version cannot be deleted because linked instances or associations exist.',
                    ES: 'No se puede eliminar la versión porque existen instancias o asociaciones vinculadas.',
                    CN: '无法删除此版本：存在关联的实例或关联记录。'
                };
                var languageMessages = message.indexOf('PROCESS_LINKED') >= 0 ? processMessagesByLanguage : messagesByLanguage;
                message = languageMessages[req.session.user.LanguageContext] || languageMessages.IT;
            }

            res.status(200).json(new response('ERR', null, { message: message }));
        });
    }
});
forms.delete('/forms/:IDModello', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');

        const IDModello = Number(req.params.IDModello);
        if (!Number.isSafeInteger(IDModello) || IDModello <= 0) {
            return res.status(200).json(new response('ERR', null, {
                code: 'INVALID_FORM_ID',
                message: 'IDModello non valido'
            }));
        }

        crud.DeleteForm({
            IDModello,
            IdAttore: req.session.user.IdAttore
        }).then(() => {
            res.status(200).json(new response('OK', null, null));
        }).catch(error => {
            const messages = {
                FORM_NOT_FOUND: {
                    IT: 'Il form non esiste o non appartiene alla tua organizzazione.',
                    GB: 'The form does not exist or does not belong to your organization.',
                    ES: 'El formulario no existe o no pertenece a su organización.',
                    CN: '表单不存在或不属于您的组织。'
                },
                FORM_IN_USE: {
                    IT: 'Impossibile eliminare il form: è utilizzato da processi o istanze.',
                    GB: 'The form cannot be deleted because it is used by processes or instances.',
                    ES: 'No se puede eliminar el formulario porque está siendo utilizado por procesos o instancias.',
                    CN: '无法删除表单：它正被流程或实例使用。'
                }
            };
            const code = error && error.code;
            const language = req.session.user.LanguageContext;
            const message = messages[code]
                ? (messages[code][language] || messages[code].IT)
                : (error && error.message ? error.message : 'Eliminazione del form non riuscita.');
            if (!messages[code]) {
                console.error('[Forms Delete Error]', error);
            }
            res.status(200).json(new response('ERR', null, { code, message }));
        });
    }
});
forms.get('/forms', function (req, res) {
    var internetAvailable = require("internet-available");
    res.set('Access-Control-Allow-Origin', '*');
    if (sessionUtil.verifyUser(req, res)) {
        internetAvailable().then(function () { return true; }).catch(function () { return false; }).then(function (conn) {
            return breadcrumb.getBreadcrumb(req.session.user.LanguageContext, 'forms').catch(function () {
                return null;
            }).then(function (processPath) {
                res.status(200).render('forms', {
                    user: req.session.user,
                    checkConn: conn,
                    processPath: processPath
                });
            });
        });
    }
});
forms.post('/forms', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');

        var myRequest = new requestForms(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.session.user.LanguageContext,
            req.body.pageIndex,
            req.body.pageSize,
            req.body.filter,
            req.body
        );
        crud.GetForms(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.stringify(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
});
forms.post('/post-model', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {

        res.set('Access-Control-Allow-Origin', '*');

        var myRequest = new requestBase(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.session.user.LanguageContext,
            req.body
        );
        crud.PostModel(myRequest).then(listOf => {
            res.status(200).json(listOf);
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
 });
// forms.delete('/richiesta-assistenza/:IDRecord', function (req, res) {
//     if (sessionUtil.verifyUser(req, res)) {
//         res.set('Access-Control-Allow-Origin', '*');

//         var myRequest = new deleteRichiestaAssistenza(
//             req.session.user.IdAttore,
//             req.session.user.IdAccount,
//             req.body.IDModelloIstanza,
//             req.body.IDProcesso,
//             req.params.IDRecord,
//             req.session.user.LanguageContext,
//             req.body
//         );

//         crud.DeleteRichiestaAssistenza(myRequest).then(listOf => {
//             res.status(200).json(
//                 new response('OK', JSON.stringify(listOf), null)
//             );
//         }).catch(err => {
//             res.status(200).json(new response('ERR', null, err));
//         }).finally(() => {

//         });
//     }
// });
module.exports = forms;