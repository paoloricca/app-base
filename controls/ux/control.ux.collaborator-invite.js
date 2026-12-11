(function ($) {
    $.fn.collaboratorInvite = function (options) {
        const settings = $.extend({
            onSuccess: function () {}
        }, options || {});
        const modal = this;
        const form = modal.find('#frm-collaborator-invite');
        const submitButton = modal.find('#btn-collaborator-invite');
        const loader = modal.find('#collaborator-invite-loader');
        const errorPanel = modal.find('#collaborator-invite-error');

        function setLoading(isLoading) {
            submitButton.prop('disabled', isLoading).attr('aria-busy', isLoading);
            loader.toggleClass('d-none', !isLoading).attr('aria-hidden', !isLoading);
        }

        modal.on('shown.bs.modal', function () {
            modal.find('#collaborator-invite-email').trigger('focus');
        });
        modal.on('hidden.bs.modal', function () {
            form[0].reset();
            errorPanel.addClass('d-none').text('');
            setLoading(false);
            modal.find('#collaborator-invite-subtitle').addClass('d-none').text('');
        });
        form.on('input change', function () {
            errorPanel.addClass('d-none').text('');
        });
        form.on('submit', function (event) {
            event.preventDefault();
            if (!form[0].checkValidity()) {
                form.addClass('was-validated');
                form.find(':invalid').first().trigger('focus');
                return;
            }

            setLoading(true);
            $.ajax({
                url: '/collaborator-invitations',
                type: 'POST',
                data: form.serialize(),
                dataType: 'json'
            }).done(function (response) {
                if (!response || response.status !== 'OK') {
                    const code = response && response.error && response.error.message;
                    const message = settings.errors[code] || settings.errors.UNKNOWN;
                    errorPanel.text(message).removeClass('d-none');
                    return;
                }

                settings.onSuccess();
                setLoading(false);
                modal.modal('hide');
            }).fail(function (xhr) {
                const response = xhr.responseJSON;
                const code = response && response.error && response.error.message;
                const message = settings.errors[code] || settings.errors.UNKNOWN;
                errorPanel.text(message).removeClass('d-none');
            }).always(function () {
                setLoading(false);
            });
        });

        function prepare(options) {
                const inviteOptions = options || {};
                form[0].reset();
                errorPanel.addClass('d-none').text('');
                setLoading(false);
                form.find('[name="IDGruppoOperativo"]').val(inviteOptions.IDGruppoOperativo || '');
                form.find('[name="IDProfiloUtente"]').val(inviteOptions.IDProfiloUtente || '');
                const subtitle = typeof inviteOptions.subtitle === 'string'
                    ? inviteOptions.subtitle.trim()
                    : '';
                modal.find('#collaborator-invite-subtitle')
                    .text(subtitle)
                    .toggleClass('d-none', !subtitle);
        }

        return {
                prepare: prepare,
                show: function (options) {
                    prepare(options);
                modal.modal('show');
            }
        };
    };

    $(function () {
        const form = $('#frm-invitation-password');
        if (!form.length) {
            return;
        }

        const password = $('#NewPassword');
        const confirmation = $('#ConfirmPassword');
        if (password.length && confirmation.length) {
            const requirements = {
                length: function (value) { return value.length >= 10; },
                mixedCase: function (value) { return /[a-z]/.test(value) && /[A-Z]/.test(value); },
                numberOrSymbol: function (value) { return /[\d@#$%]/.test(value); }
            };
            const requirementInputs = {
                length: $('#password-requirement-length'),
                mixedCase: $('#password-requirement-case'),
                numberOrSymbol: $('#password-requirement-number-symbol')
            };

            function updatePasswordRequirements() {
                Object.keys(requirements).forEach(function (name) {
                    const valid = requirements[name](password.val());
                    requirementInputs[name]
                        .toggleClass('text-success', valid)
                        .toggleClass('text-secondary', !valid)
                        .find('i')
                        .toggleClass('bi-check-lg', valid)
                        .toggleClass('bi-circle-fill', !valid);
                });
                password[0].setCustomValidity(
                    Object.keys(requirements).every(function (name) {
                        return requirements[name](password.val());
                    }) ? '' : form.data('password-policy-error')
                );
                confirmation[0].setCustomValidity(
                    confirmation.val() === password.val()
                        ? ''
                        : form.data('password-confirmation-error')
                );
            }

            form.on('input', '#NewPassword, #ConfirmPassword', updatePasswordRequirements);
            form.on('submit', function (event) {
                updatePasswordRequirements();
                if (!form[0].checkValidity()) {
                    event.preventDefault();
                    form[0].reportValidity();
                }
            });
        }
        form.on('click', '.toggle-password-visibility', function () {
            const input = $(this).siblings('input');
            const show = input.attr('type') === 'password';
            input.attr('type', show ? 'text' : 'password');
            $(this).toggleClass('bi-eye', show).toggleClass('bi-eye-slash', !show);
        });
    });
}(jQuery));
