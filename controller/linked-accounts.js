$(function () {
    const language = $('#user-menu-dropdown').closest('.dropdown').data('language')
        || 'GB';
    const messages = {
        IT: {
            noAccounts: 'Nessun altro account collegato.',
            loadingError: 'Impossibile caricare gli account collegati.',
            linkError: 'Non è stato possibile collegare questo account. Verifica le credenziali e riprova.',
            alreadyLinked: 'Account già collegato',
            switchError: 'Non è stato possibile cambiare account. Riprova.',
            showPassword: 'Mostra password',
            hidePassword: 'Nascondi password'
        },
        GB: {
            noAccounts: 'No other accounts are linked.',
            loadingError: 'Linked accounts could not be loaded.',
            linkError: 'This account could not be linked. Check the credentials and try again.',
            alreadyLinked: 'Account already linked',
            switchError: 'The account could not be changed. Please try again.',
            showPassword: 'Show password',
            hidePassword: 'Hide password'
        },
        ES: {
            noAccounts: 'No hay otras cuentas vinculadas.',
            loadingError: 'No se pudieron cargar las cuentas vinculadas.',
            linkError: 'No se pudo vincular esta cuenta. Comprueba las credenciales e inténtalo de nuevo.',
            alreadyLinked: 'La cuenta ya está vinculada',
            switchError: 'No se pudo cambiar de cuenta. Inténtalo de nuevo.',
            showPassword: 'Mostrar contraseña',
            hidePassword: 'Ocultar contraseña'
        },
        CN: {
            noAccounts: '没有关联其他账户。',
            loadingError: '无法加载关联账户。',
            linkError: '无法关联此账户。请检查凭据后重试。',
            alreadyLinked: '账户已关联',
            switchError: '无法切换账户，请重试。',
            showPassword: '显示密码',
            hidePassword: '隐藏密码'
        }
    };
    const text = messages[language] || messages.GB;
    const menu = $('#user-menu-dropdown');
    const linkedMenu = $('#linked-accounts-menu');
    const switchButton = $('.app-header-account-switch-button');
    const linkModalElement = document.getElementById('link-account-modal');
    const linkModal = linkModalElement
        ? bootstrap.Modal.getOrCreateInstance(linkModalElement)
        : null;
    const linkForm = $('#link-account-form');
    const credentialFields = linkForm.find('#linked-account-username, #linked-account-password');

    function updateFieldValidity(input, show) {
        const field = $(input);
        if (!show) {
            field.removeClass('is-valid is-invalid').removeAttr('aria-invalid');
            delete input.dataset.linkAccountTouched;
            return;
        }

        const valid = input.validity.valid;
        field.toggleClass('is-invalid', !valid)
            .toggleClass('is-valid', valid)
            .attr('aria-invalid', String(!valid));
        input.dataset.linkAccountTouched = 'true';
    }

    function resetLinkForm() {
        linkForm[0].reset();
        credentialFields.each(function () {
            updateFieldValidity(this, false);
        });
        $('#submit-link-account').prop('disabled', false);
        $('#linked-account-password').attr('type', 'password');
        $('#toggle-linked-account-password')
            .removeClass('bi-eye-fill').addClass('bi-eye-slash-fill')
            .attr('aria-label', text.showPassword);
        $('#link-account-error').removeClass('alert-warning')
            .addClass('alert-danger d-none').text('');
    }

    function renderAccounts(accounts) {
        const list = linkedMenu.find('.linked-accounts-list').empty();
        const others = accounts.filter((account) => !account.IsCurrent);
        const current = accounts.find((account) => account.IsCurrent);
        switchButton.prop('disabled', others.length === 0);

        if (current) {
            const company = $('.app-header-account-company');
            company.text(current.CompanyName).prop('hidden', !current.CompanyName);
        }

        if (others.length === 0) {
            list.append($('<span>', {
                class: 'dropdown-item-text small text-secondary linked-accounts-empty'
            }).text(text.noAccounts));
            return;
        }

        others.forEach((account) => {
            const companyName = String(account.CompanyName || '').trim();
            const companyInitials = companyName.split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((word) => word.charAt(0))
                .join('')
                .toUpperCase() || '?';
            const option = $('<button>', {
                type: 'button',
                class: 'dropdown-item linked-account-option'
            }).attr('data-account-id', account.IDAccount);
            const avatar = $('<span>', {
                class: 'app-header-account-avatar linked-account-avatar',
                'aria-hidden': 'true'
            }).text(companyInitials);
            const details = $('<span>', {
                class: 'app-header-account-details linked-account-details'
            });
            if (account.Email) {
                details.append($('<span>', { class: 'd-block text-truncate' })
                    .text(account.Email));
            }
            if (companyName) {
                details.append($('<span>', {
                    class: 'app-header-account-company d-block text-truncate'
                }).text(companyName));
            }
            option.append(avatar, details);
            list.append(option);
        });
    }

    function loadAccounts() {
        linkedMenu.find('.linked-accounts-list').empty().append(
            $('<span>', { class: 'dropdown-item-text small text-secondary' }).text('…')
        );
        $.getJSON('/account/linked')
            .done(function (response) {
                if (response.status !== 'OK' || !Array.isArray(response.data)) {
                    switchButton.prop('disabled', true);
                    linkedMenu.find('.linked-accounts-list').empty().append(
                        $('<span>', { class: 'dropdown-item-text small text-danger' }).text(text.loadingError)
                    );
                    return;
                }
                renderAccounts(response.data);
            })
            .fail(function () {
                switchButton.prop('disabled', true);
                linkedMenu.find('.linked-accounts-list').empty().append(
                    $('<span>', { class: 'dropdown-item-text small text-danger' }).text(text.loadingError)
                );
            });
    }

    function responseError(xhr, fallback) {
        const response = xhr.responseJSON;
        return response && response.error && response.error.message
            ? response.error.message
            : fallback;
    }

    function submitAccountChange(url, data, button, errorElement, fallback) {
        button.prop('disabled', true);
        $.ajax({
            url,
            type: 'POST',
            data
        }).done(function (response) {
            if (response.status === 'OK' && response.data && response.data.redirect) {
                window.location.assign(response.data.redirect);
                return;
            }
            button.prop('disabled', false);
            errorElement.removeClass('d-none').text(fallback);
        }).fail(function (xhr) {
            button.prop('disabled', false);
            const response = xhr.responseJSON;
            if (url === '/account/linked'
                && response
                && response.error
                && ['INVALID_CREDENTIALS', 'ACCOUNT_ALREADY_LINKED'].includes(response.error.code)) {
                if (response.error.code === 'INVALID_CREDENTIALS') {
                    credentialFields.each(function () {
                        $(this).removeClass('is-valid')
                            .addClass('is-invalid')
                            .attr('aria-invalid', 'true');
                        this.dataset.linkAccountTouched = 'true';
                    });
                }
                const alreadyLinked = response.error.code === 'ACCOUNT_ALREADY_LINKED';
                errorElement.toggleClass('alert-warning', alreadyLinked)
                    .toggleClass('alert-danger', !alreadyLinked);
                errorElement.removeClass('d-none')
                    .text(alreadyLinked ? text.alreadyLinked : responseError(xhr, fallback));
                return;
            }
            errorElement.removeClass('d-none')
                .text(responseError(xhr, fallback));
        });
    }

    menu.closest('.dropdown').on('shown.bs.dropdown', function (event) {
        if (event.target === $(this).find('.app-header-user-trigger')[0]) {
            loadAccounts();
        }
    });

    linkedMenu.on('click', '.linked-account-option', function () {
        const button = $(this);
        const errorElement = linkedMenu.find('.linked-accounts-error');
        errorElement.addClass('d-none').text('');
        submitAccountChange(
            '/account/linked/switch',
            { IDAccount: button.attr('data-account-id') },
            button,
            errorElement,
            text.switchError
        );
    });

    $('#linked-accounts-menu').on('click', '.linked-accounts-close', function () {
        const dropdown = bootstrap.Dropdown.getOrCreateInstance(switchButton[0]);
        dropdown.hide();
    });

    $('#open-link-account').on('click', function () {
        const dropdown = bootstrap.Dropdown.getInstance(
            menu.closest('.dropdown').find('[data-bs-toggle="dropdown"]')[0]
        );
        if (dropdown) {
            dropdown.hide();
        }
        resetLinkForm();
        linkModal.show();
    });

    credentialFields.on('blur', function () {
        updateFieldValidity(this, true);
    }).on('input', function () {
        if (this.dataset.linkAccountTouched === 'true') {
            updateFieldValidity(this, true);
        }
        $('#link-account-error').removeClass('alert-warning')
            .addClass('alert-danger d-none').text('');
    });

    $('#toggle-linked-account-password').on('click', function () {
        const input = $('#linked-account-password');
        const visible = input.attr('type') === 'text';
        input.attr('type', visible ? 'password' : 'text');
        $(this).attr('aria-label', visible ? text.showPassword : text.hidePassword)
            .toggleClass('bi-eye-slash-fill', visible)
            .toggleClass('bi-eye-fill', !visible);
    });

    linkForm.on('submit', function (event) {
        event.preventDefault();
        $('#link-account-error').addClass('d-none').text('');
        let firstInvalid = null;
        credentialFields.each(function () {
            updateFieldValidity(this, true);
            if (!this.validity.valid && !firstInvalid) {
                firstInvalid = this;
            }
        });
        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }

        submitAccountChange(
            '/account/linked',
            {
                Username: $('#linked-account-username').val(),
                Password: $('#linked-account-password').val()
            },
            $('#submit-link-account'),
            $('#link-account-error'),
            text.linkError
        );
    });

    if (linkModalElement) {
        linkModalElement.addEventListener('hidden.bs.modal', resetLinkForm);
    }
});
