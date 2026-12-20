(function ($) {
    $(function () {
        var language = $('#LanguageContext').val() || 'IT';
        var text = {
            IT: {
                back: 'Torna alla guida introduttiva',
                title: 'Crea il tuo ambiente di lavoro',
                subtitle: 'Scegli se partire da un foglio bianco oppure installa un modello preconfigurato completo di form, workflow e matrice RACI.',
                zero: 'Parti da zero',
                zeroDescription: 'Crea il tuo processo, disegna i moduli di raccolta dati e configura il flusso di lavoro su misura per la tua azienda.',
                zeroAction: 'Crea da zero',
                nonConformity: 'Non Conformità (ISO 9001)',
                quality: 'Qualità & Audit',
                nonConformityDescription: 'Gestisci segnalazioni, analisi delle cause, azioni correttive (CAPA) e verifica efficacia con matrice RACI pronta per gli ispettori.',
                procureToPay: 'Procure-to-Pay (PR → PO)',
                purchasing: 'Acquisti',
                procureToPayDescription: 'Digitalizza l’intero ciclo di acquisto con 5 workflow modulari (PR, RFI, RFP, RFQ, PO), approvazioni budget e separazione ruoli.',
                activate: 'Attiva modello',
                modalEyebrow: 'Configurazione guidata',
                modalTitle: 'Attiva: Qualità e ISO 9001 - Gestione Non Conformità',
                modalIntro: 'Verranno configurati automaticamente nel tuo ambiente tutti gli elementi necessari per iniziare subito:',
                modalFeature1: 'Voce di menu e modulo operativo Gestione Non Conformità (NC)',
                modalFeature2: 'Form dinamici a 4 sezioni (Rilevazione, Contenimento, CAPA, Verifica)',
                modalFeature3: 'Workflow a 6 stati con chat e tracciamento storico',
                modalFeature4: '4 profili utente (Segnalatore, Resp. di Area, RSQG, Direzione)',
                modalNote: 'Per farti provare subito il flusso, l’Amministratore è stato impostato come Owner di tutti gli stati. Ricordati di assegnare ai reali profili del tuo team prima dell’uso operativo.',
                sampleTitle: 'Inserisci un\'istanza di esempio',
                sampleDescription: 'Crea una segnalazione dimostrativa compilata (con messaggio in chat) per provare subito il flusso.',
                sampleStatus: 'Attivo — verrà inserita una pratica demo',
                cancel: 'Annulla',
                install: 'Installa modello',
                installing: 'Installazione in corso...',
                success: 'Modello installato correttamente.',
                error: 'Installazione non riuscita.'
            },
            GB: {
                back: 'Back to the welcome guide',
                title: 'Create your work environment',
                subtitle: 'Choose to start from a blank page or install a preconfigured model complete with forms, workflows and a RACI matrix.',
                zero: 'Start from scratch',
                zeroDescription: 'Create your process, design data collection forms, and configure a workflow tailored to your organization.',
                zeroAction: 'Create from scratch',
                nonConformity: 'Non-Conformity (ISO 9001)',
                quality: 'Quality & Audit',
                nonConformityDescription: 'Manage reports, root-cause analysis, corrective actions (CAPA), and effectiveness reviews with a RACI matrix ready for auditors.',
                procureToPay: 'Procure-to-Pay (PR → PO)',
                purchasing: 'Purchasing',
                procureToPayDescription: 'Digitize the entire purchasing cycle with 5 modular workflows (PR, RFI, RFP, RFQ, PO), budget approvals, and role separation.',
                activate: 'Activate model',
                modalEyebrow: 'Guided configuration',
                modalTitle: 'Activate: Quality and ISO 9001 - Non-Conformity Management',
                modalIntro: 'All required elements will be configured automatically in your environment so you can start immediately:',
                modalFeature1: 'Menu entry and operational module Non-Conformity Management (NC)',
                modalFeature2: 'Dynamic forms with 4 sections (Detection, Containment, CAPA, Verification)',
                modalFeature3: 'A 6-state workflow with chat and history tracking',
                modalFeature4: '4 user profiles (Reporter, Area Manager, Quality Manager, Management)',
                modalNote: 'To let you try the workflow immediately, the Administrator is set as Owner of all states. Remember to assign the actual profiles in your team before operational use.',
                sampleTitle: 'Insert an example instance',
                sampleDescription: 'Create a populated demo report (with a chat message) to try the workflow immediately.',
                sampleStatus: 'Active — a demo case will be inserted',
                cancel: 'Cancel',
                install: 'Install model',
                installing: 'Installation in progress...',
                success: 'Model installed successfully.',
                error: 'Installation failed.'
            },
            ES: {
                back: 'Volver a la guía de bienvenida',
                title: 'Crea tu entorno de trabajo',
                subtitle: 'Elige entre empezar desde una página en blanco o instalar un modelo preconfigurado con formularios, flujos de trabajo y matriz RACI.',
                zero: 'Empieza desde cero',
                zeroDescription: 'Crea tu proceso, diseña formularios de recopilación de datos y configura un flujo de trabajo a medida para tu organización.',
                zeroAction: 'Crear desde cero',
                nonConformity: 'No Conformidad (ISO 9001)',
                quality: 'Calidad y Auditoría',
                nonConformityDescription: 'Gestiona notificaciones, análisis de causas, acciones correctivas (CAPA) y revisiones de eficacia con una matriz RACI lista para los auditores.',
                procureToPay: 'Procure-to-Pay (PR → PO)',
                purchasing: 'Compras',
                procureToPayDescription: 'Digitaliza todo el ciclo de compras con 5 flujos modulares (PR, RFI, RFP, RFQ, PO), aprobaciones presupuestarias y separación de funciones.',
                activate: 'Activar modelo',
                modalEyebrow: 'Configuración guiada',
                modalTitle: 'Activar: Calidad e ISO 9001 - Gestión de No Conformidades',
                modalIntro: 'Todos los elementos necesarios se configurarán automáticamente en tu entorno para empezar de inmediato:',
                modalFeature1: 'Entrada de menú y módulo operativo Gestión de No Conformidades (NC)',
                modalFeature2: 'Formularios dinámicos con 4 secciones (Detección, Contención, CAPA, Verificación)',
                modalFeature3: 'Flujo de trabajo de 6 estados con chat y seguimiento histórico',
                modalFeature4: '4 perfiles de usuario (Informador, Resp. de Área, RSQG, Dirección)',
                modalNote: 'Para que puedas probar el flujo de inmediato, el Administrador se ha establecido como propietario de todos los estados. Recuerda asignar los perfiles reales de tu equipo antes del uso operativo.',
                sampleTitle: 'Insertar una instancia de ejemplo',
                sampleDescription: 'Crea un informe demostrativo completo (con mensaje en el chat) para probar el flujo de inmediato.',
                sampleStatus: 'Activo — se insertará un caso de demostración',
                cancel: 'Cancelar',
                install: 'Instalar modelo',
                installing: 'Instalación en curso...',
                success: 'Modelo instalado correctamente.',
                error: 'La instalación ha fallado.'
            },
            CN: {
                back: '返回欢迎指南',
                title: '创建你的工作环境',
                subtitle: '选择从空白页开始，或安装包含表单、工作流和 RACI 矩阵的预配置模板。',
                zero: '从头开始',
                zeroDescription: '创建流程、设计数据收集表单，并配置适合企业需求的工作流。',
                zeroAction: '从头创建',
                nonConformity: '不符合项 (ISO 9001)',
                quality: '质量与审计',
                nonConformityDescription: '管理问题报告、原因分析、纠正措施 (CAPA) 和有效性审核，并提供便于审核人员使用的 RACI 矩阵。',
                procureToPay: '采购到付款 (PR → PO)',
                purchasing: '采购',
                procureToPayDescription: '通过 5 个模块化工作流 (PR、RFI、RFP、RFQ、PO)、预算审批和职责分离，实现采购全流程数字化。',
                activate: '启用模板',
                modalEyebrow: '引导配置',
                modalTitle: '启用：质量与 ISO 9001 - 不符合项管理',
                modalIntro: '系统将在您的环境中自动配置所有必要元素，以便您立即开始：',
                modalFeature1: '菜单项和“不符合项管理”(NC) 操作模块',
                modalFeature2: '包含 4 个区域的动态表单（识别、遏制、CAPA、验证）',
                modalFeature3: '包含聊天和历史跟踪的 6 状态工作流',
                modalFeature4: '4 个用户角色（报告人、区域负责人、质量经理、管理层）',
                modalNote: '为了让您立即试用流程，管理员已被设为所有状态的负责人。投入使用前，请记得分配给团队中的实际角色。',
                sampleTitle: '插入示例实例',
                sampleDescription: '创建一个已填写的演示报告（包含聊天消息），立即试用流程。',
                sampleStatus: '已启用 — 将插入演示案例',
                cancel: '取消',
                install: '安装模板',
                installing: '正在安装...',
                success: '模板已成功安装。',
                error: '安装失败。'
            }
        };
        var labels = text[language] || text.IT;

        $('.onboarding-back-text').text(labels.back);
        $('.onboarding-process-title').text(labels.title);
        $('.onboarding-process-subtitle').text(labels.subtitle);
        $('.onboarding-start-title').text(labels.zero);
        $('.onboarding-start-description').text(labels.zeroDescription);
        $('.onboarding-start-action').text(labels.zeroAction);

        function renderModel(icon, title, category, description, activateHandler) {
            var $card = $('<article>', { class: 'onboarding-template-card' });
            $('<span>', { class: 'onboarding-template-icon', 'aria-hidden': 'true' })
                .append($('<i>', { class: 'bi ' + icon }))
                .appendTo($card);
            $('<h2>', { text: title }).appendTo($card);
            $('<span>', { class: 'onboarding-template-tag', text: category }).appendTo($card);
            $('<p>', { text: description }).appendTo($card);
            var $button = $('<button>', {
                type: 'button',
                class: 'btn btn-primary',
                text: labels.activate
            }).append($('<i>', { class: 'bi bi-arrow-right ms-2', 'aria-hidden': 'true' }));
            if (activateHandler) {
                $button.on('click', activateHandler);
            }
            $button.appendTo($card);
            return $card;
        }

        function openIso9001Modal() {
            var $overlay = $('<div>', { class: 'onboarding-modal-overlay', role: 'presentation' });
            var $dialog = $('<section>', {
                class: 'onboarding-install-modal',
                role: 'dialog',
                'aria-modal': 'true',
                'aria-labelledby': 'onboarding-install-modal-title'
            });
            var $header = $('<div>', { class: 'onboarding-install-modal-header' });
            $('<div>').append(
                $('<span>', { class: 'onboarding-install-modal-eyebrow', text: labels.modalEyebrow }),
                $('<h2>', { id: 'onboarding-install-modal-title', text: labels.modalTitle })
            ).appendTo($header);
            $('<button>', { type: 'button', class: 'onboarding-install-modal-close', 'aria-label': labels.cancel })
                .append($('<i>', { class: 'bi bi-x-lg', 'aria-hidden': 'true' }))
                .appendTo($header);
            $dialog.append($header);

            $('<p>', { class: 'onboarding-install-modal-intro', text: labels.modalIntro }).appendTo($dialog);
            var $features = $('<div>', { class: 'onboarding-install-modal-features' });
            [labels.modalFeature1, labels.modalFeature2, labels.modalFeature3, labels.modalFeature4].forEach(function (feature) {
                $('<div>', { class: 'onboarding-install-modal-feature' })
                    .append($('<i>', { class: 'bi bi-check-lg', 'aria-hidden': 'true' }), $('<span>', { text: feature }))
                    .appendTo($features);
            });
            $dialog.append($features);
            $('<div>', { class: 'onboarding-install-modal-note' })
                .append($('<i>', { class: 'bi bi-info-circle-fill', 'aria-hidden': 'true' }), $('<span>', { text: labels.modalNote }))
                .appendTo($dialog);

            var $sample = $('<label>', { class: 'onboarding-install-modal-sample' });
            $('<span>', { class: 'onboarding-install-modal-sample-copy' })
                .append($('<strong>', { text: labels.sampleTitle }), $('<span>', { text: labels.sampleDescription }), $('<small>', { text: labels.sampleStatus }))
                .appendTo($sample);
            var $toggle = $('<input>', { type: 'checkbox', class: 'onboarding-install-modal-toggle', checked: true });
            $('<span>', { class: 'onboarding-install-modal-switch' }).append($toggle).appendTo($sample);
            $dialog.append($sample);

            var $feedback = $('<div>', { class: 'onboarding-install-modal-feedback', role: 'status', 'aria-live': 'polite' }).appendTo($dialog);
            var $footer = $('<div>', { class: 'onboarding-install-modal-footer' });
            $('<button>', { type: 'button', class: 'btn onboarding-install-modal-cancel', text: labels.cancel }).appendTo($footer);
            var $install = $('<button>', { type: 'button', class: 'btn btn-primary onboarding-install-modal-submit', text: labels.install }).appendTo($footer);
            $dialog.append($footer);
            $overlay.append($dialog).appendTo('body').addClass('is-open');

            function closeModal() {
                $overlay.removeClass('is-open');
                window.setTimeout(function () { $overlay.remove(); }, 180);
            }
            $header.find('.onboarding-install-modal-close').on('click', closeModal);
            $footer.find('.onboarding-install-modal-cancel').on('click', closeModal);
            $overlay.on('click', function (event) {
                if (event.target === $overlay[0]) closeModal();
            });

            $install.on('click', function () {
                $install.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>' + labels.installing);
                $footer.find('button').not($install).prop('disabled', true);
                $feedback.empty();
                $.ajax({
                    url: '/onboarding/processes/iso9001/install',
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify({ createSample: $toggle.is(':checked') })
                }).done(function (result) {
                    if (!result || result.status !== 'OK') {
                        $feedback.addClass('is-error').text(labels.error);
                        $install.prop('disabled', false).text(labels.install);
                        $footer.find('button').not($install).prop('disabled', false);
                        return;
                    }
                    $feedback.addClass('is-success').html('<i class="bi bi-check-circle-fill me-2" aria-hidden="true"></i>' + labels.success);
                    window.setTimeout(function () {
                        window.location.href = result.data && result.data.redirectUrl
                            ? result.data.redirectUrl
                            : '/dynamic-forms';
                    }, 1400);
                }).fail(function (xhr) {
                    var message = labels.error;
                    try {
                        var response = JSON.parse(xhr.responseText);
                        if (response && response.error && response.error.message) message = response.error.message;
                    } catch (ignore) {}
                    $feedback.addClass('is-error').text(message);
                    $install.prop('disabled', false).text(labels.install);
                    $footer.find('button').not($install).prop('disabled', false);
                });
            });
        }

        var $templates = $('.onboarding-template-cards');
        $templates.append(renderModel(
            'bi-shield-check',
            labels.nonConformity,
            labels.quality,
            labels.nonConformityDescription,
            openIso9001Modal
        ));
        $templates.append(renderModel(
            'bi-cart',
            labels.procureToPay,
            labels.purchasing,
            labels.procureToPayDescription
        ));
    });
}(jQuery));
