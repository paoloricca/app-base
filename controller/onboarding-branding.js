(function ($) {
    $(function () {
        var language = $('#LanguageContext').val() || 'IT';
        var labels = {
            IT: {
                back: 'Torna alla guida introduttiva',
                title: 'Impostazioni azienda',
                subtitle: 'Aggiungi il logo e scegli i colori che rappresentano la tua organizzazione.',
                logo: 'Logo aziendale',
                logoHint: 'Carica un’immagine PNG, JPEG, GIF o WebP (massimo 5 MB).',
                primary: 'Colore principale',
                light: 'Colore di sfondo',
                save: 'Salva personalizzazione',
                skip: 'Salta per ora',
                saved: 'Personalizzazione salvata.',
                savedIncomplete: 'Modifiche salvate. Per completare questo passaggio puoi scegliere colori diversi dai predefiniti oppure saltarlo.',
                skipped: 'Passaggio completato. Ti riportiamo alla dashboard…',
                error: 'Non è stato possibile salvare la personalizzazione. Riprova.',
                logoFallback: 'Logo non disponibile'
            },
            GB: {
                back: 'Back to the welcome guide',
                title: 'Company settings',
                subtitle: 'Add a logo and choose the colors that represent your organization.',
                logo: 'Company logo',
                logoHint: 'Upload a PNG, JPEG, GIF, or WebP image (5 MB maximum).',
                primary: 'Primary color',
                light: 'Background color',
                save: 'Save branding',
                skip: 'Skip for now',
                saved: 'Your branding has been saved.',
                savedIncomplete: 'Changes saved. To complete this step, choose colors different from the defaults or skip it.',
                skipped: 'Step completed. Returning to the dashboard…',
                error: 'Your branding could not be saved. Please try again.',
                logoFallback: 'Logo unavailable'
            },
            ES: {
                back: 'Volver a la guía de bienvenida',
                title: 'Configuración de empresa',
                subtitle: 'Añade un logo y elige los colores que representan a tu organización.',
                logo: 'Logo de la empresa',
                logoHint: 'Sube una imagen PNG, JPEG, GIF o WebP (máximo 5 MB).',
                primary: 'Color principal',
                light: 'Color de fondo',
                save: 'Guardar personalización',
                skip: 'Saltar por ahora',
                saved: 'Personalización guardada.',
                savedIncomplete: 'Cambios guardados. Para completar este paso, elige colores distintos de los predeterminados o sáltalo.',
                skipped: 'Paso completado. Volviendo al panel…',
                error: 'No se pudo guardar la personalización. Inténtalo de nuevo.',
                logoFallback: 'Logo no disponible'
            },
            CN: {
                back: '返回欢迎指南',
                title: '企业设置',
                subtitle: '添加徽标并选择代表您组织的颜色。',
                logo: '公司徽标',
                logoHint: '上传 PNG、JPEG、GIF 或 WebP 图片（最大 5 MB）。',
                primary: '主色',
                light: '背景色',
                save: '保存品牌设置',
                skip: '暂时跳过',
                saved: '品牌设置已保存。',
                savedIncomplete: '更改已保存。选择不同于默认值的颜色或跳过此步骤即可完成。',
                skipped: '步骤已完成，正在返回仪表板…',
                error: '无法保存品牌设置，请重试。',
                logoFallback: '徽标不可用'
            }
        }[language] || null;
        var text = labels || {
            back: 'Back to the welcome guide',
            title: 'Company settings',
            subtitle: 'Add a logo and choose the colors that represent your organization.',
            logo: 'Company logo',
            logoHint: 'Upload a PNG, JPEG, GIF, or WebP image (5 MB maximum).',
            primary: 'Primary color',
            light: 'Background color',
            save: 'Save branding',
            skip: 'Skip for now',
            saved: 'Your branding has been saved.',
            savedIncomplete: 'Changes saved. To complete this step, choose colors different from the defaults or skip it.',
            skipped: 'Step completed. Returning to the dashboard…',
            error: 'Your branding could not be saved. Please try again.',
            logoFallback: 'Logo unavailable'
        };
        var $form = $('#onboarding-branding-form');
        var $message = $('.onboarding-branding-message');
        var $save = $('.onboarding-branding-save');
        var $logo = $('#onboarding-branding-logo');
        var $primary = $('#onboarding-branding-primary');
        var $light = $('#onboarding-branding-light');
        var logoPreviewUrl = null;

        $('.onboarding-branding-back').text(text.back);
        $('.onboarding-branding-title').text(text.title);
        $('.onboarding-branding-subtitle').text(text.subtitle);
        $('label[for="onboarding-branding-logo"]').text(text.logo);
        $('.onboarding-branding-logo-hint').text(text.logoHint);
        $('label[for="onboarding-branding-primary"]').text(text.primary);
        $('label[for="onboarding-branding-light"]').text(text.light);
        $('.onboarding-branding-skip-label').text(text.skip);
        $save.text(text.save);

        function updatePreview() {
            var $preview = $('.onboarding-branding-preview');
            $preview.css({
                '--onboarding-brand-primary': $primary.val(),
                '--onboarding-brand-light': $light.val()
            });
        }

        function updateLogoPreview() {
            if (logoPreviewUrl) {
                URL.revokeObjectURL(logoPreviewUrl);
                logoPreviewUrl = null;
            }
            var $image = $('.onboarding-branding-preview-logo');
            var $placeholder = $('.onboarding-branding-preview-placeholder');
            var file = $logo[0].files && $logo[0].files[0];
            var logoSource = $logo.attr('data-current-logo') || '';
            if (file) {
                logoPreviewUrl = URL.createObjectURL(file);
                logoSource = logoPreviewUrl;
            }
            if (logoSource) {
                $image.attr('src', logoSource).removeClass('d-none');
                $placeholder.addClass('d-none');
            } else {
                $image.addClass('d-none');
                $placeholder.removeClass('d-none');
            }
        }

        function showMessage(message, isError) {
            $message.text(message)
                .toggleClass('alert-danger', Boolean(isError))
                .toggleClass('alert-success', !isError)
                .removeClass('d-none');
        }

        function unwrap(response) {
            if (!response || response.status !== 'OK') {
                var message = response && response.error
                    ? (response.error.message || response.error)
                    : text.error;
                throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
            }
            return response.data;
        }

        $form.on('input change', 'input[type="color"]', updatePreview);
        $logo.on('change', updateLogoPreview);
        $('.onboarding-branding-preview-logo').on('error', function () {
            $(this).addClass('d-none');
            $('.onboarding-branding-preview-placeholder').text(text.logoFallback).removeClass('d-none');
        });

        $form.on('submit', function (event) {
            event.preventDefault();
            $save.prop('disabled', true);
            $message.addClass('d-none');
            var formData = new FormData($form[0]);
            if (!$logo[0].files || !$logo[0].files.length) {
                formData.delete('logo');
            }
            $.ajax({
                url: '/dashboard/api/onboarding/branding',
                method: 'PUT',
                data: formData,
                processData: false,
                contentType: false
            }).done(function (response) {
                try {
                    var status = unwrap(response);
                    showMessage(status.steps.branding ? text.saved : text.savedIncomplete, false);
                    if (status.steps.branding) {
                        window.setTimeout(function () {
                            window.location.href = '/dashboard';
                        }, 700);
                    }
                } catch (error) {
                    showMessage(error.message, true);
                }
            }).fail(function (xhr) {
                var responseError = xhr.responseJSON && xhr.responseJSON.error;
                showMessage(
                    responseError && (responseError.message || responseError) || text.error,
                    true
                );
            }).always(function () {
                $save.prop('disabled', false);
            });
        });

        $('.onboarding-branding-skip').on('change', function () {
            if (!this.checked) {
                return;
            }
            $(this).prop('disabled', true);
            $.ajax({
                url: '/dashboard/api/onboarding/branding/skip',
                method: 'PUT'
            }).done(function (response) {
                try {
                    unwrap(response);
                    showMessage(text.skipped, false);
                    window.setTimeout(function () {
                        window.location.href = '/dashboard';
                    }, 700);
                } catch (error) {
                    showMessage(error.message, true);
                    $('.onboarding-branding-skip').prop('checked', false).prop('disabled', false);
                }
            }).fail(function (xhr) {
                var responseError = xhr.responseJSON && xhr.responseJSON.error;
                showMessage(
                    responseError && (responseError.message || responseError) || text.error,
                    true
                );
                $('.onboarding-branding-skip').prop('checked', false).prop('disabled', false);
            });
        });

        updatePreview();
    });
}(jQuery));
