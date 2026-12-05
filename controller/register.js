$(function () {
    var currentStep = 1;
    var form = $('#frmRegister');
    var languageContext = $('#LanguageContext').val();
    var translations = {
        IT: {
            showPassword: 'Mostra password',
            hidePassword: 'Nascondi password',
            registering: 'Registrazione in corso…',
            register: 'Registrati',
            registrationFailed: 'Non è stato possibile completare la registrazione.',
            networkError: 'Errore di connessione. Riprova tra qualche istante.'
        },
        GB: {
            showPassword: 'Show password',
            hidePassword: 'Hide password',
            registering: 'Registering…',
            register: 'Register',
            registrationFailed: 'Registration could not be completed.',
            networkError: 'Connection error. Please try again in a moment.'
        },
        ES: {
            showPassword: 'Mostrar contraseña',
            hidePassword: 'Ocultar contraseña',
            registering: 'Registrando…',
            register: 'Registrarse',
            registrationFailed: 'No se pudo completar el registro.',
            networkError: 'Error de conexión. Inténtalo de nuevo dentro de un momento.'
        },
        CN: {
            showPassword: '显示密码',
            hidePassword: '隐藏密码',
            registering: '正在注册…',
            register: '注册',
            registrationFailed: '无法完成注册。',
            networkError: '连接错误，请稍后重试。'
        }
    };
    var copy = translations[languageContext] || translations.IT;
    var personalFields = ['Nome', 'Cognome', 'Email', 'Password'];
    var organizationFields = ['Denominazione', 'DimensioneTeam', 'AccettazionePrivacy'];

    function showStep(step) {
        currentStep = step;
        $('.register-step-panel').addClass('d-none');
        $('#register-step-' + step).removeClass('d-none');
        $('.register-step-indicator').removeClass('active');
        $('#register-step-indicator-' + step).addClass('active');
        $('#register-error, #register-info').addClass('d-none');
        if (step === 2) {
            $('#Denominazione').trigger('focus');
        } else {
            $('#Nome').trigger('focus');
        }
    }

    function showError(message) {
        $('#register-error').removeClass('d-none').text(message);
        $('#register-error')[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function updateFieldValidity(input, show) {
        input.classList.toggle('is-invalid', show && !input.validity.valid);
        input.classList.toggle('is-valid', show && input.validity.valid);
        input.dataset.registerTouched = show ? 'true' : 'false';
    }

    function validateFields(fieldNames) {
        var firstInvalid = null;
        fieldNames.forEach(function (name) {
            var input = document.getElementById(name);
            updateFieldValidity(input, true);
            if (!input.validity.valid && !firstInvalid) {
                firstInvalid = input;
            }
        });
        return firstInvalid;
    }

    function showPrivacyNotice() {
        $('#register-info').removeClass('d-none');
        $('#register-info')[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    $('#register-next').on('click', function () {
        var firstInvalid = validateFields(personalFields);
        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }
        showStep(2);
    });

    $('#register-back').on('click', function () {
        showStep(1);
    });

    $('#show-register-password').on('click', function () {
        var input = document.getElementById('Password');
        var visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        $(this).toggleClass('bi-eye-slash', !visible).toggleClass('bi-eye', visible);
        $(this).attr('aria-label', visible ? copy.hidePassword : copy.showPassword);
    });

    $('#select-container ul li').on('click', function () {
        var selectedLanguage = $(this).attr('lang-selection');
        $(this).prependTo($(this).parent());
        document.location.href = '/register/' + selectedLanguage;
    });
    var selectedLanguage = $('.' + languageContext);
    if (selectedLanguage.length) {
        selectedLanguage.prependTo(selectedLanguage.parent());
    }

    form.on('input change blur', '.form-control, .form-select, #AccettazionePrivacy', function (event) {
        if (this.dataset.registerTouched === 'true' || event.type === 'blur') {
            updateFieldValidity(this, true);
        }
        if (this.id === 'AccettazionePrivacy' && this.checked) {
            $('#register-info').addClass('d-none');
        }
    });

    form.on('submit', async function (event) {
        event.preventDefault();
        $('#register-error').addClass('d-none').text('');
        $('#register-info').addClass('d-none');

        if (currentStep !== 2) {
            return;
        }

        var firstInvalid = validateFields(personalFields.concat(organizationFields));
        if (firstInvalid) {
            if (firstInvalid.id === 'AccettazionePrivacy') {
                showPrivacyNotice();
            }
            firstInvalid.focus();
            return;
        }

        var submitButton = $('#register-submit');
        submitButton.prop('disabled', true);
        submitButton.find('.register-submit-label').text(copy.registering);

        try {
            var response = await fetch('/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    LanguageContext: $('#LanguageContext').val(),
                    Nome: $('#Nome').val(),
                    Cognome: $('#Cognome').val(),
                    Email: $('#Email').val(),
                    Password: $('#Password').val(),
                    Denominazione: $('#Denominazione').val(),
                    PartitaIva: $('#PartitaIva').val(),
                    DimensioneTeam: $('#DimensioneTeam').val(),
                    AccettazionePrivacy: $('#AccettazionePrivacy').is(':checked')
                })
            });
            var result = await response.json();
            if (!response.ok) {
                showError(result.message || copy.registrationFailed);
                return;
            }
            window.location.assign(result.redirect || '/dashboard');
        } catch (error) {
            showError(copy.networkError);
        } finally {
            submitButton.prop('disabled', false);
            submitButton.find('.register-submit-label').text(copy.register);
        }
    });
});
