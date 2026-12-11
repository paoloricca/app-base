const express = require('express');
const path = require('path');
const response = require('../model/response');
const crud = require('../crud/persone');
const invitations = require('../utils/collaborator-invitations');
const breadcrumb = require('../crud/breadcrumb');
const sessionUtil = require('../utils/session');

const gestioneUtenti = express.Router();

function sendError(res, error) {
    res.status(200).json(new response('ERR', null, {
        message: error.code || error.message,
        sender: 'GestioneUtenti'
    }));
}

async function renderPage(req, res) {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }

    try {
        const info = await breadcrumb.getBreadcrumbInfo(
            req.session.user.LanguageContext,
            'Configuration/frmSystemUsers'
        );
        res.render('gestione-utenti', {
            user: req.session.user,
            processPath: info.processPath,
            processName: info.processPath.split(' / ').pop(),
            collaboratorInviteTemplate: path.resolve(
                __dirname,
                '../controls/ui/control.ui.collaborator-invite.ejs'
            )
        });
    } catch (error) {
        res.status(500).send(error.message || 'Unable to load the Collaborators page.');
    }
}

async function requirePermission(req, res, permission) {
    const permissions = await crud.GetGestioneUtentiPermissions(
        req.session.user.IDProfiloUtenteDefault
    );
    if (!permissions[permission]) {
        sendError(res, { code: 'FORBIDDEN' });
        return false;
    }
    return true;
}

gestioneUtenti.get('/gestione-utenti-script', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../controller/gestione-utenti.js'));
});

gestioneUtenti.get('/control-collaborator-invite-script', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../controls/ux/control.ux.collaborator-invite.js'));
});

gestioneUtenti.get(['/Configuration/frmSystemUsers', '/gestione-utenti'], renderPage);

gestioneUtenti.get('/gestione-utenti-permissions', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            const permissions = await crud.GetGestioneUtentiPermissions(
                req.session.user.IDProfiloUtenteDefault
            );
            res.status(200).json(new response('OK', permissions, null));
        } catch (error) {
            sendError(res, error);
        }
    }
});

gestioneUtenti.get('/persone', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            const data = await crud.GetPersone({
                pageIndex: req.query.pageIndex,
                pageSize: req.query.pageSize,
                nome: req.query.nome,
                cognome: req.query.cognome,
                isPublic: req.query.isPublic
            }, req.session.user.IdAttore, req.session.user.LanguageContext);
            res.status(200).json(new response('OK', data, null));
        } catch (error) {
            sendError(res, crud.mapDatabaseError(error));
        }
    }
});

gestioneUtenti.get('/persone/:idpersona', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            const persona = await crud.GetPersona(req.params.idpersona);
            res.status(200).json(new response('OK', persona, null));
        } catch (error) {
            sendError(res, crud.mapDatabaseError(error));
        }
    }
});

gestioneUtenti.get('/contratti/:idcontratto/account', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            if (!await requirePermission(req, res, 'canAccount')) {
                return;
            }
            const account = await crud.GetContrattoAccount(
                req.params.idcontratto,
                req.session.user.IdAttore
            );
            res.status(200).json(new response('OK', account, null));
        } catch (error) {
            sendError(res, crud.mapDatabaseError(error));
        }
    }
});

gestioneUtenti.put('/contratti/:idcontratto/account', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            if (!await requirePermission(req, res, 'canAccount')) {
                return;
            }
            const account = await crud.SaveContrattoAccount(
                req.params.idcontratto,
                req.body,
                req.session.user.IdAttore
            );
            res.status(200).json(new response('OK', account, null));
        } catch (error) {
            sendError(res, crud.mapDatabaseError(error));
        }
    }
});

gestioneUtenti.post('/persone', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            if (!await requirePermission(req, res, 'canInsert')) {
                return;
            }
            const id = await crud.CreatePersona(
                req.body,
                req.session.user.IdAccount,
                req.session.user.IdAttore
            );
            res.status(200).json(new response('OK', { IDPersona: id }, null));
        } catch (error) {
            sendError(res, crud.mapDatabaseError(error));
        }
    }
});

gestioneUtenti.post('/collaborator-invitations', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }

    let collaborator;
    try {
        if (!await requirePermission(req, res, 'canInsert')) {
            return;
        }
        invitations.assertInvitationDeliveryConfigured();
        collaborator = await crud.CreateCollaboratorInvitation(
            req.body,
            req.session.user
        );
        await invitations.createInvitation(collaborator);
        res.status(200).json(new response('OK', null, null));
    } catch (error) {
        if (collaborator && collaborator.created) {
            try {
                await crud.DeletePendingCollaboratorInvitation(collaborator);
            } catch (cleanupError) {
                console.error('[Collaborator Invitation Cleanup Error]', cleanupError);
                error.code = 'INVITATION_CLEANUP_FAILED';
            }
        }
        const expectedError = error.code === 'DUPLICATE_ACCOUNT_EMAIL'
            || error.code === 'INVITATION_NOT_CONFIGURED'
            || error.code === 'INVALID_EMAIL'
            || error.code === 'INVALID_INVITATION_LANGUAGE'
            || error.code === 'INVALID_INVITATION_PROFILE'
            || error.code === 'INVALID_COLLABORATOR_NAME';
        if (!expectedError && error.code !== 'INVITATION_CLEANUP_FAILED') {
            console.error('[Collaborator Invitation Error]', error);
            error.code = 'INVITATION_FAILED';
        }
        sendError(res, error);
    }
});

gestioneUtenti.put('/persone/:idpersona', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            if (!await requirePermission(req, res, 'canEdit')) {
                return;
            }
            await crud.UpdatePersona(req.params.idpersona, req.body);
            res.status(200).json(new response('OK', null, null));
        } catch (error) {
            sendError(res, crud.mapDatabaseError(error));
        }
    }
});

gestioneUtenti.delete('/persone/:idpersona', async (req, res) => {
    if (sessionUtil.verifyUser(req, res)) {
        try {
            if (!await requirePermission(req, res, 'canDelete')) {
                return;
            }
            await crud.DeletePersona(req.params.idpersona);
            res.status(200).json(new response('OK', null, null));
        } catch (error) {
            sendError(res, crud.mapDatabaseError(error));
        }
    }
});

module.exports = gestioneUtenti;
