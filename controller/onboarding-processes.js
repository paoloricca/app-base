(function ($) {
    $(function () {
        var language = $('#LanguageContext').val() || 'IT';
        var text = {
            IT: {
                back: 'Torna alla guida introduttiva',
                title: 'Configura i tuoi processi e workflow',
                subtitle: 'Scegli se partire da un foglio bianco oppure installa un modello preconfigurato completo di form, workflow e matrice RACI.',
                zero: 'Parti da zero',
                zeroDescription: 'Crea manualmente il tuo processo, disegna i form dinamici e costruisci la macchina a stati su misura per la tua azienda.',
                zeroAction: 'Crea da zero',
                nonConformity: 'Non Conformità (ISO 9001)',
                quality: 'Qualità & Audit',
                nonConformityDescription: 'Gestisci segnalazioni, analisi delle cause, azioni correttive (CAPA) e verifica efficacia con matrice RACI pronta per gli ispettori.',
                procureToPay: 'Procure-to-Pay (PR → PO)',
                purchasing: 'Acquisti',
                procureToPayDescription: 'Digitalizza l’intero ciclo di acquisto con 5 workflow modulari (PR, RFI, RFP, RFQ, PO), approvazioni budget e separazione ruoli.',
                activate: 'Attiva modello'
            },
            GB: {
                back: 'Back to the welcome guide',
                title: 'Configure processes and workflows',
                subtitle: 'Choose to start from a blank page or install a preconfigured model complete with forms, workflows and a RACI matrix.',
                zero: 'Start from scratch',
                zeroDescription: 'Create your process manually, design dynamic forms and build a state machine tailored to your organization.',
                zeroAction: 'Create from scratch',
                nonConformity: 'Non-Conformity (ISO 9001)',
                quality: 'Quality & Audit',
                nonConformityDescription: 'Manage reports, root-cause analysis, corrective actions (CAPA), and effectiveness reviews with a RACI matrix ready for auditors.',
                procureToPay: 'Procure-to-Pay (PR → PO)',
                purchasing: 'Purchasing',
                procureToPayDescription: 'Digitize the entire purchasing cycle with 5 modular workflows (PR, RFI, RFP, RFQ, PO), budget approvals, and role separation.',
                activate: 'Activate model'
            },
            ES: {
                back: 'Volver a la guía de bienvenida',
                title: 'Configura tus procesos y flujos de trabajo',
                subtitle: 'Elige entre empezar desde una página en blanco o instalar un modelo preconfigurado con formularios, flujos de trabajo y matriz RACI.',
                zero: 'Empieza desde cero',
                zeroDescription: 'Crea tu proceso manualmente, diseña formularios dinámicos y construye una máquina de estados a medida para tu organización.',
                zeroAction: 'Crear desde cero',
                nonConformity: 'No Conformidad (ISO 9001)',
                quality: 'Calidad y Auditoría',
                nonConformityDescription: 'Gestiona notificaciones, análisis de causas, acciones correctivas (CAPA) y revisiones de eficacia con una matriz RACI lista para los auditores.',
                procureToPay: 'Procure-to-Pay (PR → PO)',
                purchasing: 'Compras',
                procureToPayDescription: 'Digitaliza todo el ciclo de compras con 5 flujos modulares (PR, RFI, RFP, RFQ, PO), aprobaciones presupuestarias y separación de funciones.',
                activate: 'Activar modelo'
            },
            CN: {
                back: '返回欢迎指南',
                title: '配置流程和工作流',
                subtitle: '选择从空白页开始，或安装包含表单、工作流和 RACI 矩阵的预配置模板。',
                zero: '从头开始',
                zeroDescription: '手动创建流程，设计动态表单，并构建适合组织需求的状态机。',
                zeroAction: '从头创建',
                nonConformity: '不符合项 (ISO 9001)',
                quality: '质量与审计',
                nonConformityDescription: '管理问题报告、原因分析、纠正措施 (CAPA) 和有效性审核，并提供便于审核人员使用的 RACI 矩阵。',
                procureToPay: '采购到付款 (PR → PO)',
                purchasing: '采购',
                procureToPayDescription: '通过 5 个模块化工作流 (PR、RFI、RFP、RFQ、PO)、预算审批和职责分离，实现采购全流程数字化。',
                activate: '启用模板'
            }
        };
        var labels = text[language] || text.IT;

        $('.onboarding-back-text').text(labels.back);
        $('.onboarding-process-title').text(labels.title);
        $('.onboarding-process-subtitle').text(labels.subtitle);
        $('.onboarding-start-title').text(labels.zero);
        $('.onboarding-start-description').text(labels.zeroDescription);
        $('.onboarding-start-action').text(labels.zeroAction);

        function renderModel(icon, title, category, description) {
            var $card = $('<article>', { class: 'onboarding-template-card' });
            $('<span>', { class: 'onboarding-template-icon', 'aria-hidden': 'true' })
                .append($('<i>', { class: 'bi ' + icon }))
                .appendTo($card);
            $('<h2>', { text: title }).appendTo($card);
            $('<span>', { class: 'onboarding-template-tag', text: category }).appendTo($card);
            $('<p>', { text: description }).appendTo($card);
            $('<button>', {
                type: 'button',
                class: 'btn btn-primary',
                text: labels.activate
            }).append($('<i>', { class: 'bi bi-arrow-right ms-2', 'aria-hidden': 'true' }))
                .appendTo($card);
            return $card;
        }

        var $templates = $('.onboarding-template-cards');
        $templates.append(renderModel(
            'bi-shield-check',
            labels.nonConformity,
            labels.quality,
            labels.nonConformityDescription
        ));
        $templates.append(renderModel(
            'bi-cart',
            labels.procureToPay,
            labels.purchasing,
            labels.procureToPayDescription
        ));
    });
}(jQuery));
