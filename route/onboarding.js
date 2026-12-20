const express = require('express');
const path = require('path');
const fs = require('fs');
const formidable = require('formidable');
const response = require('../model/response');
const sessionUtil = require('../utils/session');
const onboarding = require('../crud/onboarding');
const { identifyFile } = require('../utils/workflow-chat-file');

const router = express.Router();
const maxBrandingLogoSize = 5 * 1024 * 1024;

function isPositiveInteger(value) {
    return Number.isSafeInteger(value) && value > 0;
}

function actorIds(req) {
    const user = req.session.user;
    return {
        IdAttore: Number(user.IdAttore),
        IdAccount: Number(user.IdAccount)
    };
}

function sendError(res, error, status) {
    console.error('[Onboarding Error]', error);
    res.status(status || 500).json(new response('ERR', null, {
        message: error && error.message ? error.message : 'Onboarding could not be completed.'
    }));
}

function getFieldValue(fields, name) {
    const value = fields && fields[name];
    return Array.isArray(value) ? value[0] : value;
}

function parseBrandingForm(req) {
    return new Promise((resolve, reject) => {
        const form = new formidable.IncomingForm({
            multiples: false,
            maxFiles: 1,
            maxFileSize: maxBrandingLogoSize,
            maxTotalFileSize: maxBrandingLogoSize,
            maxFields: 2,
            maxFieldsSize: 4096,
            allowEmptyFiles: true,
            minFileSize: 0
        });
        const receivedFiles = [];
        form.on('fileBegin', (fieldName, file) => receivedFiles.push(file));
        form.on('file', (fieldName, file) => receivedFiles.push(file));
        form.parse(req, (error, fields, files) => {
            const uploadedFiles = Array.from(new Set(receivedFiles.concat(
                Object.values(files || {}).flat().filter(Boolean)
            )));
            if (error) {
                error.uploadedFiles = uploadedFiles;
                reject(error);
                return;
            }

            const logoFiles = files && files.logo;
            const parsedLogoFile = Array.isArray(logoFiles) ? logoFiles[0] : logoFiles;
            if (uploadedFiles.some(file => file !== parsedLogoFile)) {
                const invalidFileError = new Error('Only one logo image can be uploaded.');
                invalidFileError.statusCode = 400;
                invalidFileError.uploadedFiles = uploadedFiles;
                reject(invalidFileError);
                return;
            }
            resolve({
                fields,
                logoFile: parsedLogoFile && parsedLogoFile.size > 0 ? parsedLogoFile : null,
                uploadedFiles
            });
        });
    });
}

async function removeTemporaryFiles(files) {
    for (const file of files || []) {
        try {
            await fs.promises.unlink(file.filepath);
        } catch (error) {
            if (error.code !== 'ENOENT') {
                console.error('[Onboarding Logo Temp File Cleanup Error]', error);
            }
        }
    }
}

async function requireAdministrator(req, res) {
    const ids = actorIds(req);
    if (!isPositiveInteger(ids.IdAttore) || !isPositiveInteger(ids.IdAccount)) {
        res.sendStatus(401);
        return null;
    }

    const status = await onboarding.getStatus(ids.IdAttore, ids.IdAccount);
    if (!status.isAdministrator) {
        res.sendStatus(403);
        return null;
    }
    req.session.user.IsAdministrator = true;
    req.session.user.CompanyLogo = status.branding.logo;
    req.session.user.AppColor = status.branding.primaryColor;
    req.session.user.AppColorLight = status.branding.lightColor;
    if (status.completed < 4) {
        req.session.onboardingPending = true;
    }
    return { ids, status };
}

router.get('/onboarding-processes-script', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../controller/onboarding-processes.js'));
});

router.post('/onboarding/processes/iso9001/install', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }
    try {
        const access = await requireAdministrator(req, res);
        if (!access) {
            return;
        }
        const ids = actorIds(req);
        const createSample = req.body && (req.body.createSample === true || req.body.createSample === 'true');
        const processId = await onboarding.installIso9001Template(ids.IdAttore, ids.IdAccount, createSample);
        res.status(200).json(new response('OK', { redirectUrl: '/dynamic-forms/' + processId }, null));
    } catch (error) {
        sendError(res, error, 500);
    }
});

router.get('/onboarding-branding-script', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../controller/onboarding-branding.js'));
});

router.get('/onboarding/branding/logo', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }
    const IdAttore = Number(req.session.user.IdAttore);
    if (!isPositiveInteger(IdAttore)) {
        return res.sendStatus(401);
    }
    try {
        const logo = await onboarding.getLogo(IdAttore);
        if (!logo) {
            return res.sendStatus(404);
        }
        res.set({
            'Cache-Control': 'no-store',
            'Content-Disposition': 'inline',
            'X-Content-Type-Options': 'nosniff'
        });
        res.type(logo.mimeType).send(logo.image);
    } catch (error) {
        console.error('[Onboarding Logo Read Error]', error);
        res.sendStatus(500);
    }
});

router.get('/onboarding/processes', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }
    try {
        const access = await requireAdministrator(req, res);
        if (!access) {
            return;
        }
        res.status(200).render('onboarding-processes', {
            user: req.session.user,
            branding: access.status.branding
        });
    } catch (error) {
        console.error('[Onboarding Process Page Error]', error);
        res.status(500).send('The process setup page could not be loaded.');
    }
});

router.get('/onboarding/branding', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }
    try {
        const access = await requireAdministrator(req, res);
        if (!access) {
            return;
        }
        res.status(200).render('onboarding-branding', {
            user: req.session.user,
            branding: access.status.branding
        });
    } catch (error) {
        console.error('[Onboarding Branding Page Error]', error);
        res.status(500).send('The branding setup page could not be loaded.');
    }
});

router.get('/dashboard/api/onboarding/status', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }
    try {
        const ids = actorIds(req);
        if (!isPositiveInteger(ids.IdAttore) || !isPositiveInteger(ids.IdAccount)) {
            return res.sendStatus(401);
        }
        const status = await onboarding.getStatus(ids.IdAttore, ids.IdAccount);
        if (status.isAdministrator && status.completed === 4) {
            req.session.onboardingPending = false;
        }
        res.set('Cache-Control', 'no-store');
        res.status(200).json(new response('OK', status, null));
    } catch (error) {
        sendError(res, error);
    }
});

router.put('/dashboard/api/onboarding/branding', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }

    let uploadedFiles = [];
    try {
        const access = await requireAdministrator(req, res);
        if (!access) {
            return;
        }
        const form = await parseBrandingForm(req);
        uploadedFiles = form.uploadedFiles;
        const primaryColor = String(getFieldValue(form.fields, 'primaryColor') || '')
            .trim()
            .toUpperCase();
        const lightColor = String(getFieldValue(form.fields, 'lightColor') || '')
            .trim()
            .toUpperCase();
        if (!/^#[0-9A-F]{6}$/.test(primaryColor) || !/^#[0-9A-F]{6}$/.test(lightColor)) {
            return res.status(400).json(new response('ERR', null, {
                message: 'Choose two valid six-digit hexadecimal colors.'
            }));
        }

        let logo = null;
        if (form.logoFile) {
            let mimeType;
            try {
                mimeType = await identifyFile(form.logoFile, maxBrandingLogoSize);
            } catch (error) {
                if (!error.code) {
                    return res.status(400).json(new response('ERR', null, {
                        message: 'The company logo must be a PNG, JPEG, GIF, or WebP image.'
                    }));
                }
                throw error;
            }
            if (!mimeType.startsWith('image/')) {
                return res.status(400).json(new response('ERR', null, {
                    message: 'The company logo must be a PNG, JPEG, GIF, or WebP image.'
                }));
            }
            logo = await fs.promises.readFile(form.logoFile.filepath);
        }
        await onboarding.updateBranding(access.ids.IdAttore, access.ids.IdAccount, {
            logo,
            primaryColor,
            lightColor
        });
        const status = await onboarding.getStatus(access.ids.IdAttore, access.ids.IdAccount);
        res.status(200).json(new response('OK', status, null));
    } catch (error) {
        uploadedFiles = error.uploadedFiles || uploadedFiles;
        const statusCode = error.statusCode || error.httpCode ||
            (error.code === 1009 || error.code === 'maxFileSizeExceeded' ? 413 : 500);
        sendError(res, error, statusCode);
    } finally {
        await removeTemporaryFiles(uploadedFiles);
    }
});

router.put('/dashboard/api/onboarding/branding/skip', async (req, res) => {
    if (!sessionUtil.verifyUser(req, res)) {
        return;
    }
    try {
        const access = await requireAdministrator(req, res);
        if (!access) {
            return;
        }
        await onboarding.skipBranding(access.ids.IdAttore, access.ids.IdAccount);
        const status = await onboarding.getStatus(access.ids.IdAttore, access.ids.IdAccount);
        res.status(200).json(new response('OK', status, null));
    } catch (error) {
        sendError(res, error);
    }
});

module.exports = router;
