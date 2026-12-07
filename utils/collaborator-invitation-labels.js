const LABELS = {
    IT: {
        inviteTitle: 'Aggiungi un nuovo collaboratore',
        cancel: 'Annulla',
        email: 'E-mail',
        nome: 'Nome',
        cognome: 'Cognome',
        inviteLanguage: 'Lingua dell’invito',
        emailInvalid: 'Inserisci un indirizzo e-mail valido.',
        languageInvalid: 'Seleziona una lingua per l’invito.',
        inviteImageAlt: 'Illustrazione dell’invito a un collaboratore',
        inviteInfo: 'Aggiungi un collaboratore digitando il suo indirizzo e-mail, riceverà un messaggio di posta elettronica che lo informa sulla richiesta di collaborazione: il suo Account resterà temporaneamente disabilitato fino a quando non confermerà l’invito.',
        addCollaborator: 'Aggiungi',
        errors: {
            DUPLICATE_ACCOUNT_EMAIL: 'Esiste già un account con questo indirizzo e-mail per l’azienda.',
            INVALID_EMAIL: 'Inserire un indirizzo e-mail valido (massimo 50 caratteri).',
            INVALID_INVITATION_LANGUAGE: 'Selezionare una lingua valida per l’invito.',
            INVALID_INVITATION_PROFILE: 'Il profilo utente selezionato non è valido.',
            INVALID_COLLABORATOR_NAME: 'Nome e cognome non possono superare 50 caratteri.',
            INVITATION_NOT_CONFIGURED: 'L’invio degli inviti non è configurato. Contattare l’amministratore.',
            INVITATION_CLEANUP_FAILED: 'Non è stato possibile completare l’invito né annullare la creazione dell’account. Contattare l’amministratore.',
            INVITATION_FAILED: 'Non è stato possibile completare l’invito. Riprova più tardi.',
            FORBIDDEN: 'Non si dispone dell’autorizzazione necessaria per questa operazione.',
            UNKNOWN: 'Si è verificato un errore durante l’operazione.'
        }
    },
    GB: {
        inviteTitle: 'Add a new collaborator',
        cancel: 'Cancel',
        email: 'E-mail',
        nome: 'First name',
        cognome: 'Surname',
        inviteLanguage: 'Invitation language',
        emailInvalid: 'Enter a valid e-mail address.',
        languageInvalid: 'Select an invitation language.',
        inviteImageAlt: 'Illustration of a collaborator invitation',
        inviteInfo: 'Add a collaborator by entering their e-mail address. They will receive an e-mail informing them about the collaboration request; their account will remain temporarily disabled until they confirm the invitation.',
        addCollaborator: 'Add',
        errors: {
            DUPLICATE_ACCOUNT_EMAIL: 'An account with this e-mail address already exists for this organization.',
            INVALID_EMAIL: 'Enter a valid e-mail address (up to 50 characters).',
            INVALID_INVITATION_LANGUAGE: 'Select a valid invitation language.',
            INVALID_INVITATION_PROFILE: 'The selected user profile is invalid.',
            INVALID_COLLABORATOR_NAME: 'First name and surname cannot exceed 50 characters.',
            INVITATION_NOT_CONFIGURED: 'Invitation delivery is not configured. Contact your administrator.',
            INVITATION_CLEANUP_FAILED: 'The invitation could not be completed or rolled back. Contact your administrator.',
            INVITATION_FAILED: 'The invitation could not be completed. Please try again later.',
            FORBIDDEN: 'You are not authorized to perform this operation.',
            UNKNOWN: 'An error occurred while processing the request.'
        }
    },
    ES: {
        inviteTitle: 'Añadir un nuevo colaborador',
        cancel: 'Cancelar',
        email: 'Correo electrónico',
        nome: 'Nombre',
        cognome: 'Apellido',
        inviteLanguage: 'Idioma de la invitación',
        emailInvalid: 'Introduce una dirección de correo electrónico válida.',
        languageInvalid: 'Selecciona un idioma para la invitación.',
        inviteImageAlt: 'Ilustración de una invitación a un colaborador',
        inviteInfo: 'Añade un colaborador introduciendo su dirección de correo electrónico. Recibirá un mensaje que le informa de la solicitud de colaboración; su cuenta permanecerá temporalmente deshabilitada hasta que confirme la invitación.',
        addCollaborator: 'Añadir',
        errors: {
            DUPLICATE_ACCOUNT_EMAIL: 'Ya existe una cuenta con este correo electrónico en la empresa.',
            INVALID_EMAIL: 'Introduce un correo electrónico válido (máximo 50 caracteres).',
            INVALID_INVITATION_LANGUAGE: 'Selecciona un idioma válido para la invitación.',
            INVALID_INVITATION_PROFILE: 'El perfil de usuario seleccionado no es válido.',
            INVALID_COLLABORATOR_NAME: 'El nombre y los apellidos no pueden superar los 50 caracteres.',
            INVITATION_NOT_CONFIGURED: 'El envío de invitaciones no está configurado. Contacta con el administrador.',
            INVITATION_CLEANUP_FAILED: 'No se pudo completar ni revertir la invitación. Contacta con el administrador.',
            INVITATION_FAILED: 'No se pudo completar la invitación. Inténtalo de nuevo más tarde.',
            FORBIDDEN: 'No tiene autorización para realizar esta operación.',
            UNKNOWN: 'Se produjo un error al procesar la solicitud.'
        }
    },
    CN: {
        inviteTitle: '添加新协作者',
        cancel: '取消',
        email: '电子邮件',
        nome: '名字',
        cognome: '姓氏',
        inviteLanguage: '邀请语言',
        emailInvalid: '请输入有效的电子邮件地址。',
        languageInvalid: '请选择邀请语言。',
        inviteImageAlt: '协作者邀请插图',
        inviteInfo: '输入电子邮箱地址即可添加协作者。对方将收到协作邀请邮件；在确认邀请之前，其账户将暂时保持禁用状态。',
        addCollaborator: '添加',
        errors: {
            DUPLICATE_ACCOUNT_EMAIL: '该公司已存在使用此电子邮件地址的账户。',
            INVALID_EMAIL: '请输入有效的电子邮件地址（最多 50 个字符）。',
            INVALID_INVITATION_LANGUAGE: '请选择有效的邀请语言。',
            INVALID_INVITATION_PROFILE: '所选用户配置无效。',
            INVALID_COLLABORATOR_NAME: '名字和姓氏不能超过 50 个字符。',
            INVITATION_NOT_CONFIGURED: '邀请邮件发送功能尚未配置，请联系管理员。',
            INVITATION_CLEANUP_FAILED: '无法完成或撤销邀请，请联系管理员。',
            INVITATION_FAILED: '无法完成邀请，请稍后重试。',
            FORBIDDEN: '您没有执行此操作的权限。',
            UNKNOWN: '处理请求时发生错误。'
        }
    }
};

function getCollaboratorInvitationLabels(language) {
    return LABELS[language] || LABELS.IT;
}

module.exports = getCollaboratorInvitationLabels;
