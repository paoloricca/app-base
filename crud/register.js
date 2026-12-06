const bcrypt = require('bcrypt');
const sql = require('mssql/msnodesqlv8');
const connection = require('../config.db');

const TEAM_DIMENSIONS = [10, 50, 200, 201];

function validationError(publicCode, message) {
    const error = new Error(message);
    error.statusCode = 400;
    error.publicCode = publicCode;
    error.publicMessage = message;
    return error;
}

function readRegistrationFields(registration = {}) {
    const nome = typeof registration.Nome === 'string' ? registration.Nome.trim() : '';
    const cognome = typeof registration.Cognome === 'string' ? registration.Cognome.trim() : '';
    const email = typeof registration.Email === 'string' ? registration.Email.trim().toLowerCase() : '';
    const password = typeof registration.Password === 'string' ? registration.Password : '';
    const denominazione = typeof registration.Denominazione === 'string'
        ? registration.Denominazione.trim()
        : '';
    const partitaIva = typeof registration.PartitaIva === 'string'
        ? registration.PartitaIva.trim()
        : '';
    const teamDimension = Number(registration.DimensioneTeam);

    if (!nome || nome.length > 50 || !cognome || cognome.length > 50) {
        throw validationError('INVALID_PERSON_FIELDS', 'Inserisci nome e cognome (massimo 50 caratteri).');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) {
        throw validationError('INVALID_EMAIL', 'Inserisci un indirizzo e-mail valido.');
    }
    if (Buffer.byteLength(password, 'utf8') < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        throw validationError('INVALID_PASSWORD', 'La password deve contenere almeno 8 caratteri e non superare 72 byte.');
    }
    if (!denominazione || denominazione.length > 100) {
        throw validationError('INVALID_ORGANIZATION', 'Inserisci la denominazione dell’azienda (massimo 100 caratteri).');
    }
    if (partitaIva.length > 23) {
        throw validationError('INVALID_VAT', 'La Partita IVA non può superare 23 caratteri.');
    }
    if (!TEAM_DIMENSIONS.includes(teamDimension)) {
        throw validationError('INVALID_TEAM_SIZE', 'Seleziona una dimensione del team valida.');
    }
    if (registration.AccettazionePrivacy !== true) {
        throw validationError('PRIVACY_REQUIRED', 'Per registrarti devi accettare i Termini di Servizio e l’informativa Privacy.');
    }

    return {
        Nome: nome,
        Cognome: cognome,
        Email: email,
        Password: password,
        Denominazione: denominazione,
        PartitaIva: partitaIva || null,
        TeamDimension: teamDimension
    };
}

function mapDatabaseError(error) {
    if (error.number === 51001) {
        error.statusCode = 409;
        error.publicCode = 'DUPLICATE_EMAIL';
        error.publicMessage = 'Questa e-mail è già registrata.';
    } else if (error.number === 51002) {
        error.statusCode = 409;
        error.publicCode = 'DUPLICATE_ORGANIZATION';
        error.publicMessage = 'Esiste già un’organizzazione con questa denominazione.';
    } else if (error.number === 51003) {
        error.publicCode = 'TRIAL_TYPE_UNAVAILABLE';
    } else if (error.number === 51004) {
        error.statusCode = 409;
        error.publicCode = 'ACTIVE_CONTRACT_EXISTS';
    } else if (error.number === 51005) {
        error.statusCode = 409;
        error.publicCode = 'DUPLICATE_VAT';
    } else if (error.number === 51006) {
        error.statusCode = 409;
        error.publicCode = 'EMAIL_IDENTITY_AMBIGUOUS';
    } else if (error.number === 51007) {
        error.statusCode = 503;
        error.publicCode = 'REGISTRATION_BUSY';
    }
    return error;
}

async function prepareRegistration(registration) {
    const fields = readRegistrationFields(registration);
    const passwordHash = await bcrypt.hash(fields.Password, 12);
    const preparedFields = { ...fields };
    delete preparedFields.Password;
    return { ...preparedFields, PasswordHash: passwordHash };
}

async function registerPrepared(fields) {
    try {
        await sql.connect(connection);
        const request = new sql.Request();
        request.input('Nome', sql.VarChar(50), fields.Nome);
        request.input('Cognome', sql.VarChar(50), fields.Cognome);
        request.input('Email', sql.VarChar(150), fields.Email);
        request.input('PasswordHash', sql.VarChar(255), fields.PasswordHash);
        request.input('Denominazione', sql.VarChar(100), fields.Denominazione);
        request.input('PartitaIva', sql.VarChar(23), fields.PartitaIva);
        request.input('TeamDimension', sql.Int, fields.TeamDimension);

        const result = await request.execute('SP_SELF_ONBOARDING');
        if (!result.recordset || result.recordset.length !== 1) {
            throw new Error('SP_SELF_ONBOARDING did not return the registration session data.');
        }
        return result.recordset[0];
    } catch (error) {
        throw mapDatabaseError(error);
    }
}

module.exports = { prepareRegistration, registerPrepared, readRegistrationFields };
