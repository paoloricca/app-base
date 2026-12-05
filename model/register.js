class modelRegister {
    constructor(body = {}) {
        this.Nome = body.Nome;
        this.Cognome = body.Cognome;
        this.Email = body.Email;
        this.Password = body.Password;
        this.Denominazione = body.Denominazione;
        this.PartitaIva = body.PartitaIva;
        this.DimensioneTeam = body.DimensioneTeam;
        this.AccettazionePrivacy = body.AccettazionePrivacy;
    }
}

module.exports = modelRegister;
