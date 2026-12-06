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
            verificationTitle: 'Verifica la tua e-mail',
            verificationSent: 'Abbiamo inviato un codice di 6 cifre a',
            verificationHint: 'Inserisci il codice ricevuto per confermare l’indirizzo e attivare il tuo account.',
            verify: 'Conferma e attiva',
            verifying: 'Verifica in corso…',
            resendCode: 'Invia di nuovo il codice',
            editDetails: 'Modifica i dati',
            otpInvalid: 'Inserisci un codice di verifica valido a 6 cifre.',
            registrationFailed: 'Non è stato possibile completare la registrazione.',
            networkError: 'Errore di connessione. Riprova tra qualche istante.'
        },
        GB: {
            showPassword: 'Show password',
            hidePassword: 'Hide password',
            registering: 'Registering…',
            register: 'Register',
            verificationTitle: 'Verify your e-mail',
            verificationSent: 'We sent a 6-digit code to',
            verificationHint: 'Enter the code to verify your e-mail address and activate your account.',
            verify: 'Confirm and activate',
            verifying: 'Verifying…',
            resendCode: 'Resend code',
            editDetails: 'Edit details',
            otpInvalid: 'Enter a valid 6-digit verification code.',
            registrationFailed: 'Registration could not be completed.',
            networkError: 'Connection error. Please try again in a moment.'
        },
        ES: {
            showPassword: 'Mostrar contraseña',
            hidePassword: 'Ocultar contraseña',
            registering: 'Registrando…',
            register: 'Registrarse',
            verificationTitle: 'Verifica tu correo',
            verificationSent: 'Hemos enviado un código de 6 dígitos a',
            verificationHint: 'Introduce el código recibido para confirmar tu correo y activar la cuenta.',
            verify: 'Confirmar y activar',
            verifying: 'Verificando…',
            resendCode: 'Reenviar código',
            editDetails: 'Editar datos',
            otpInvalid: 'Introduce un código de verificación válido de 6 dígitos.',
            registrationFailed: 'No se pudo completar el registro.',
            networkError: 'Error de conexión. Inténtalo de nuevo dentro de un momento.'
        },
        CN: {
            showPassword: '显示密码',
            hidePassword: '隐藏密码',
            registering: '正在注册…',
            register: '注册',
            verificationTitle: '验证您的电子邮箱',
            verificationSent: '我们已向以下地址发送了 6 位验证码：',
            verificationHint: '请输入收到的验证码以确认电子邮箱并激活账户。',
            verify: '确认并激活',
            verifying: '正在验证…',
            resendCode: '重新发送验证码',
            editDetails: '修改信息',
            otpInvalid: '请输入有效的 6 位验证码。',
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
        if (step !== 3) {
            $('#register-otp-status').addClass('d-none');
        }
        if (step === 2) {
            $('#Denominazione').trigger('focus');
        } else if (step === 3) {
            $('.register-otp-digit').first().trigger('focus');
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

    function getRegistrationPayload() {
        return {
            LanguageContext: $('#LanguageContext').val(),
            Nome: $('#Nome').val(),
            Cognome: $('#Cognome').val(),
            Email: $('#Email').val(),
            Password: $('#Password').val(),
            Denominazione: $('#Denominazione').val(),
            PartitaIva: $('#PartitaIva').val(),
            DimensioneTeam: $('#DimensioneTeam').val(),
            AccettazionePrivacy: $('#AccettazionePrivacy').is(':checked')
        };
    }

    function setSubmitState(button, busy, label) {
        button.prop('disabled', busy);
        button.find('.register-submit-label').text(label);
    }

    async function initializeRegistration(button) {
        $('#register-error').addClass('d-none').text('');
        var firstInvalid = validateFields(personalFields.concat(organizationFields));
        if (firstInvalid) {
            var invalidStep = personalFields.includes(firstInvalid.id) ? 1 : 2;
            showStep(invalidStep);
            if (firstInvalid.id === 'AccettazionePrivacy') {
                showPrivacyNotice();
            }
            firstInvalid.focus();
            return;
        }

        setSubmitState(button, true, copy.registering);
        try {
            var response = await fetch('/register/init', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(getRegistrationPayload())
            });
            var result = await response.json();
            if (!response.ok) {
                showError(result.message || copy.registrationFailed);
                return;
            }
            $('#register-otp-email').text(result.email);
            $('#register-otp-status').removeClass('d-none');
            showStep(3);
            $('#register-otp-status').removeClass('d-none');
            $('.register-otp-digit').val('');
        } catch (error) {
            showError(copy.networkError);
        } finally {
            setSubmitState(button, false, copy.register);
        }
    }

    async function verifyRegistration() {
        var code = $('.register-otp-digit').map(function () {
            return this.value;
        }).get().join('');
        if (!/^\d{6}$/.test(code)) {
            showError(copy.otpInvalid);
            $('.register-otp-digit').filter(function () { return !this.value; }).first().trigger('focus');
            return;
        }

        var button = $('#register-verify');
        button.prop('disabled', true).find('.register-verify-label').text(copy.verifying);
        $('#register-error').addClass('d-none').text('');
        try {
            var response = await fetch('/register/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    LanguageContext: $('#LanguageContext').val(),
                    Email: $('#Email').val(),
                    CodiceOTP: code
                })
            });
            var result = await response.json();
            if (!response.ok) {
                if (['DUPLICATE_EMAIL', 'DUPLICATE_ORGANIZATION', 'DUPLICATE_VAT',
                    'EMAIL_IDENTITY_AMBIGUOUS'].includes(result.code)) {
                    showStep(result.code === 'EMAIL_IDENTITY_AMBIGUOUS' ? 1 : 2);
                }
                showError(result.message || copy.registrationFailed);
                return;
            }
            window.location.assign(result.redirect || '/dashboard');
        } catch (error) {
            showError(copy.networkError);
        } finally {
            button.prop('disabled', false).find('.register-verify-label').text(copy.verify);
        }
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

    $('#register-edit-details').on('click', function () {
        showStep(2);
    });

    $('#register-verify').on('click', verifyRegistration);

    $('#register-resend').on('click', function () {
        initializeRegistration($('#register-submit'));
    });

    form.on('input', '.register-otp-digit', function () {
        var digits = this.value.replace(/\D/g, '').slice(0, 6);
        if (digits.length > 1) {
            $('.register-otp-digit').each(function (index) {
                this.value = digits[index] || '';
            });
            $('.register-otp-digit').eq(Math.min(digits.length - 1, 5)).trigger('focus');
            return;
        }
        this.value = digits;
        if (this.value && this.nextElementSibling) {
            this.nextElementSibling.focus();
        }
    });

    form.on('keydown', '.register-otp-digit', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            verifyRegistration();
            return;
        }
        if (event.key === 'Backspace' && !this.value && this.previousElementSibling) {
            this.previousElementSibling.focus();
        }
    });

    form.on('paste', '.register-otp-digit', function (event) {
        var pasted = (event.originalEvent.clipboardData || window.clipboardData)
            .getData('text')
            .replace(/\D/g, '')
            .slice(0, 6);
        if (!pasted) {
            return;
        }
        event.preventDefault();
        $('.register-otp-digit').each(function (index) {
            this.value = pasted[index] || '';
        });
        $('.register-otp-digit').eq(Math.min(pasted.length, 5)).trigger('focus');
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

        initializeRegistration($('#register-submit'));
    });
});
