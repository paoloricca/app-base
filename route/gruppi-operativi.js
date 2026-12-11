const express = require('express');
const gruppiOperativi = express.Router();
const bodyParser = require('body-parser');
var request = require('../model/request-gruppi-operativi');
var requestGruppiOperativiList = require('../model/request-gruppi-operativi-list');
var response = require('../model/response');
const crud = require('../crud/gruppi-operativi');
const fs = require('fs');
const path = require('path');
const sessionUtil = require('../utils/session')
const session = require('express-session');
const getCollaboratorInvitationLabels = require('../utils/collaborator-invitation-labels');
const breadcrumb = require('../crud/breadcrumb');

async function renderTeamsPage(req, res, groupId) {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }

    const currentGroupId = groupId == null ? null : Number(groupId);
    if (groupId != null && (!Number.isSafeInteger(currentGroupId) || currentGroupId <= 0)) {
        res.status(404).send('Team not found.');
        return;
    }

    res.set('Access-Control-Allow-Origin', '*');
    req.session.user.OffsetRows = 0;
    req.session.save();

    const user = req.session.user;
    const myRequest = new request(
        user.IdAttore,
        user.IdAccount,
        currentGroupId,
        user.LanguageContext,
        user.OffsetRows,
        user.NextRows
    );

    try {
        const results = await Promise.all([
            crud.GetGruppiOperativi(myRequest),
            breadcrumb.getBreadcrumbInfo(user.LanguageContext, 'teams'),
            currentGroupId === null
                ? Promise.resolve('[]')
                : crud.GetTeamBreadcrumb(myRequest)
        ]);
        const teamBreadcrumb = JSON.parse(results[2]);
        const parentTeam = teamBreadcrumb.length > 1
            ? teamBreadcrumb[teamBreadcrumb.length - 2]
            : null;
        res.status(200).render('gruppi-operativi', {
            user,
            processPath: results[1].processPath,
            data: JSON.parse(results[0]),
            teamBreadcrumb,
            backTeamUrl: parentTeam ? '/teams/' + parentTeam.IdGruppoOperativo : '/teams',
            IdGruppoOperativoParent: currentGroupId,
            collaboratorInviteTemplate: path.resolve(
                __dirname,
                '../controls/ui/control.ui.collaborator-invite.ejs'
            ),
            collaboratorInviteLabels: getCollaboratorInvitationLabels(user.LanguageContext)
        });
    } catch (error) {
        console.error('Unable to load Team page:', error);
        res.status(500).send(error.message || 'Unable to load the Team page.');
    }
}

gruppiOperativi.get('/gruppi-operativi-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../controller/gruppi-operativi.js');
    res.sendFile(filePath);
});
gruppiOperativi.get('/utility-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../utils/utility.js');
    res.sendFile(filePath);
});
gruppiOperativi.get('/control-utenti-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../controls/ux/control.ux.utenti.js');
    res.sendFile(filePath);
});
gruppiOperativi.get('/control-processi-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../controls/ux/control.ux.processi.js');
    res.sendFile(filePath);
});
gruppiOperativi.get('/control-processi-azioni-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../controls/ux/control.ux.processi.azioni.js');
    res.sendFile(filePath);
});
gruppiOperativi.get('/control-pager-script', (req, res) => {
    const filePath = path.resolve(__dirname, '../controls/ux/control.ux.pager.js');
    res.sendFile(filePath);
});
gruppiOperativi.get('/attore-risorse', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');
        var myRequest = new request(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.params.idgruppooperativo,
            req.session.user.LanguageContext,
            req.session.user.OffsetRows,
            req.session.user.NextRows,
        );
        crud.GetAttoreRisorse(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.parse(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {
        });
    }
});
gruppiOperativi.get('/gruppo-operativo/:idgruppooperativo', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');

        var myRequest = new request(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.params.idgruppooperativo,
            req.session.user.LanguageContext,
            req.session.user.OffsetRows,
            req.session.user.NextRows,
        );
        crud.GetGruppoOperativo(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.parse(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
});
gruppiOperativi.put('/gruppo-operativo/:idgruppooperativo', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');
        var myRequest = new request(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.params.idgruppooperativo,
            req.session.user.LanguageContext,
            req.session.user.OffsetRows,
            req.session.user.NextRows,
            req.body
        );
        crud.PutGruppoOperativo(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.parse(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
});
gruppiOperativi.post('/gruppo-operativo', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');
        var myRequest = new request(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.params.idgruppooperativo,
            req.session.user.LanguageContext,
            req.session.user.OffsetRows,
            req.session.user.NextRows,
            req.body
        );
        crud.PostGruppoOperativo(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.parse(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
});
function deleteGruppoOperativo(req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');
        var myRequest = new request(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.params.idgruppooperativo,
            req.session.user.LanguageContext,
            req.session.user.OffsetRows,
            req.session.user.NextRows,
            req.body
        );
        crud.DeleteGruppoOperativo(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.parse(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
}
gruppiOperativi.delete('/gruppo-operativo/:idgruppooperativo', deleteGruppoOperativo);
gruppiOperativi.delete('/teams/:idgruppooperativo', deleteGruppoOperativo);
gruppiOperativi.get('/teams', (req, res) => renderTeamsPage(req, res, null));
gruppiOperativi.get('/teams/:idgruppooperativo', (req, res) => {
    renderTeamsPage(req, res, req.params.idgruppooperativo);
});
gruppiOperativi.get('/gruppi-operativi', (req, res) => res.redirect(301, '/teams'));
gruppiOperativi.get('/gruppi-operativi/:idgruppooperativo', (req, res) => {
    res.redirect(301, '/teams/' + encodeURIComponent(req.params.idgruppooperativo));
});
gruppiOperativi.get('/gruppi-operativi-list/:idgruppooperativo', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');
        var myRequest = new requestGruppiOperativiList(
            req.session.user.IdAttore,
            req.session.user.IdAccount,
            req.params.idgruppooperativo,
            req.session.user.LanguageContext,
            req.body
        );
        crud.GetGruppiOperativiList(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.parse(listOf), null)
            );
        }).catch(err => {
            res.status(200).json(new response('ERR', null, err));
        }).finally(() => {

        });
    }
});
gruppiOperativi.post('/gruppi-operativi', function (req, res) {
    if (sessionUtil.verifyUser(req, res)) {
        res.set('Access-Control-Allow-Origin', '*');

        req.session.user.OffsetRows = req.session.user.OffsetRows + req.session.user.NextRows;
        req.session.save();

        var myRequest = new request(
            req.session.user.LanguageContext,
            req.session.user.OffsetRows,
            req.session.user.NextRows,
        );

        crud.GetGruppiOperativi(myRequest).then(listOf => {
            res.status(200).json(
                new response('OK', JSON.parse(listOf), null)
            );

        }).catch(err => {
            console.log('Errors: ' + err)
            res.status(200).json(new response('ERR', null, err));

        }).finally(() => {
        })
    }
});

module.exports = gruppiOperativi;