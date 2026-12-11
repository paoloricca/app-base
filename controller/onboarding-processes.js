(function ($) {
    $(function () {
        var language = $('#LanguageContext').val() || 'IT';
        var text = {
            IT: {
                back: 'Torna alla guida introduttiva',
                title: 'Configura i tuoi processi e workflow',
                subtitle: 'Scegli se partire da un foglio bianco oppure usa un modello già presente nella tua organizzazione.',
                zero: 'Parti da zero',
                zeroDescription: 'Crea un nuovo processo e configura form e workflow secondo le esigenze della tua azienda.',
                zeroAction: 'Crea da zero',
                load: 'Caricamento dei modelli disponibili…',
                empty: 'Non ci sono ancora modelli con un form pronto. Puoi creare un processo da zero e configurarlo.',
                modelDescription: 'Usa questo modello di form per configurare il tuo processo.',
                modelTag: 'Modello disponibile',
                workflow: 'Workflow da associare',
                noWorkflow: 'Nessun workflow disponibile',
                use: 'Usa il modello',
                createWorkflowHint: 'Non hai ancora un workflow da associare?',
                createWorkflow: 'Crea un workflow',
                error: 'Non è stato possibile caricare i modelli. Riprova più tardi.'
            },
            GB: {
                back: 'Back to the welcome guide',
                title: 'Configure processes and workflows',
                subtitle: 'Start from a blank page or use a model already available in your organization.',
                zero: 'Start from scratch',
                zeroDescription: 'Create a process and configure its form and workflow for your organization.',
                zeroAction: 'Create from scratch',
                load: 'Loading available models…',
                empty: 'There are no form-ready models yet. You can create a process from scratch and configure it.',
                modelDescription: 'Use this form model to configure your process.',
                modelTag: 'Available model',
                workflow: 'Workflow to use',
                noWorkflow: 'No workflows available',
                use: 'Use model',
                createWorkflowHint: 'Do you need a workflow?',
                createWorkflow: 'Create a workflow',
                error: 'The available models could not be loaded. Please try again later.'
            },
            ES: {
                back: 'Volver a la guía de bienvenida',
                title: 'Configura tus procesos y flujos de trabajo',
                subtitle: 'Empieza desde una página en blanco o usa un modelo disponible en tu organización.',
                zero: 'Empieza desde cero',
                zeroDescription: 'Crea un proceso y configura el formulario y el flujo de trabajo para tu organización.',
                zeroAction: 'Crear desde cero',
                load: 'Cargando modelos disponibles…',
                empty: 'Todavía no hay modelos con formularios. Puedes crear un proceso desde cero y configurarlo.',
                modelDescription: 'Usa este modelo de formulario para configurar tu proceso.',
                modelTag: 'Modelo disponible',
                workflow: 'Flujo de trabajo asociado',
                noWorkflow: 'No hay flujos de trabajo',
                use: 'Usar modelo',
                createWorkflowHint: '¿Necesitas un flujo de trabajo?',
                createWorkflow: 'Crear un flujo de trabajo',
                error: 'No se pudieron cargar los modelos. Inténtalo más tarde.'
            },
            CN: {
                back: '返回欢迎指南',
                title: '配置流程和工作流',
                subtitle: '从空白页开始，或使用组织中已有的模板。',
                zero: '从头开始',
                zeroDescription: '创建流程，并根据组织需求配置表单和工作流。',
                zeroAction: '从头创建',
                load: '正在加载可用模板…',
                empty: '目前没有可用表单模板。您可以从头创建并配置流程。',
                modelDescription: '使用此表单模板配置流程。',
                modelTag: '可用模板',
                workflow: '关联工作流',
                noWorkflow: '没有可用工作流',
                use: '使用模板',
                createWorkflowHint: '还没有可关联的工作流？',
                createWorkflow: '创建工作流',
                error: '无法加载可用模板，请稍后重试。'
            }
        }[language] || null;

        var labels = text || {
            back: 'Back to the welcome guide',
            title: 'Configure processes and workflows',
            subtitle: 'Start from a blank page or use a model already available in your organization.',
            zero: 'Start from scratch',
            zeroDescription: 'Create a process and configure its form and workflow for your organization.',
            zeroAction: 'Create from scratch',
            load: 'Loading available models…',
            empty: 'There are no form-ready models yet. You can create a process from scratch and configure it.',
            modelDescription: 'Use this form model to configure your process.',
            modelTag: 'Available model',
            workflow: 'Workflow to use',
            noWorkflow: 'No workflows available',
            use: 'Use model',
            createWorkflowHint: 'Do you need a workflow?',
            createWorkflow: 'Create a workflow',
            error: 'The available models could not be loaded. Please try again later.'
        };

        $('.onboarding-back-text').text(labels.back);
        $('.onboarding-process-title').text(labels.title);
        $('.onboarding-process-subtitle').text(labels.subtitle);
        $('.onboarding-start-title').text(labels.zero);
        $('.onboarding-start-description').text(labels.zeroDescription);
        $('.onboarding-start-action').text(labels.zeroAction);
        $('.onboarding-loading-text').text(labels.load);

        function unwrap(response) {
            if (!response || response.status !== 'OK' || !Array.isArray(response.data)) {
                var message = response && response.error
                    ? (response.error.message || response.error)
                    : labels.error;
                throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
            }
            return response.data;
        }

        function getJson(url) {
            return $.getJSON(url).then(unwrap);
        }

        function latestFormVersion(modelId) {
            return getJson('/processi-gestione/modelli/' + encodeURIComponent(modelId) + '/versioni')
                .then(function (versions) {
                    return versions.find(function (version) {
                        return version.DataIstanza != null;
                    }) || null;
                });
        }

        function latestWorkflowVersion(workflowId) {
            return getJson('/processi-gestione/workflow/' + encodeURIComponent(workflowId) + '/versioni')
                .then(function (versions) {
                    return versions[0] || null;
                });
        }

        function processEditorUrl(model, version, workflowOptions) {
            var params = new URLSearchParams({
                onboardingCreate: '1',
                modelId: String(model.IDModello),
                modelVersionId: String(version.IDVersione)
            });
            if (workflowOptions.length) {
                var selectedWorkflow = workflowOptions[0];
                params.set('workflowId', String(selectedWorkflow.IDWorkflow));
                params.set('workflowVersionId', String(selectedWorkflow.IDVersioneWorkflow));
            }
            return '/processi-gestione?' + params.toString();
        }

        function renderModel(model, version, workflows) {
            var $card = $('<article>', { class: 'onboarding-template-card' });
            $('<span>', { class: 'onboarding-template-icon', 'aria-hidden': 'true' })
                .append($('<i>', { class: 'bi bi-shield-check' }))
                .appendTo($card);
            $('<h2>', { text: model.Description || ('Modello ' + model.IDModello) }).appendTo($card);
            $('<span>', { class: 'onboarding-template-tag', text: labels.modelTag }).appendTo($card);
            $('<p>', { text: labels.modelDescription }).appendTo($card);

            var workflowOptions = workflows.filter(function (workflow) {
                return workflow.IDVersioneWorkflow != null;
            });
            var $workflowSelect = null;
            if (workflowOptions.length) {
                $('<label>', {
                    class: 'form-label small text-secondary w-100 text-start',
                    text: labels.workflow
                }).appendTo($card);
                $workflowSelect = $('<select>', {
                    class: 'form-select form-select-sm onboarding-template-workflow'
                }).appendTo($card);
                workflowOptions.forEach(function (workflow) {
                    $('<option>', {
                        value: workflow.IDWorkflow + ':' + workflow.IDVersioneWorkflow,
                        text: workflow.Description || ('Workflow ' + workflow.IDWorkflow)
                    }).appendTo($workflowSelect);
                });
            }

            var $useButton = $('<a>', {
                class: 'btn btn-primary onboarding-model-use',
                text: labels.use
            }).append($('<i>', { class: 'bi bi-arrow-right ms-2', 'aria-hidden': 'true' }))
                .appendTo($card);

            function updateLink() {
                var selectedWorkflows = workflowOptions;
                if ($workflowSelect && $workflowSelect.val()) {
                    var ids = $workflowSelect.val().split(':');
                    selectedWorkflows = [{
                        IDWorkflow: Number(ids[0]),
                        IDVersioneWorkflow: Number(ids[1])
                    }];
                }
                $useButton.attr('href', processEditorUrl(model, version, selectedWorkflows));
            }

            if ($workflowSelect) {
                $workflowSelect.on('change', updateLink);
            }
            updateLink();
            return $card;
        }

        function showError(message) {
            $('.onboarding-process-error').text(message || labels.error).removeClass('d-none');
            $('.onboarding-template-loading').addClass('d-none');
        }

        Promise.all([
            getJson('/processi-gestione/modelli'),
            getJson('/processi-gestione/workflow')
        ]).then(function (results) {
            var models = results[0];
            var workflows = results[1];
            return Promise.all([
                Promise.all(models.map(function (model) {
                    return latestFormVersion(model.IDModello).then(function (version) {
                        return version ? { model: model, version: version } : null;
                    });
                })),
                Promise.all(workflows.map(function (workflow) {
                    return latestWorkflowVersion(workflow.IDWorkflow).then(function (version) {
                        return version ? {
                            IDWorkflow: workflow.IDWorkflow,
                            IDVersioneWorkflow: version.IDVersioneWorkflow,
                            Description: workflow.Description
                        } : null;
                    });
                }))
            ]);
        }).then(function (results) {
            var models = results[0].filter(Boolean);
            var workflows = results[1].filter(Boolean);
            $('.onboarding-template-loading').addClass('d-none');
            if (!models.length) {
                $('.onboarding-template-empty')
                    .text(labels.empty)
                    .removeClass('d-none');
            }
            models.forEach(function (item) {
                $('.onboarding-template-cards').append(
                    renderModel(item.model, item.version, workflows)
                );
            });
            if (!workflows.length) {
                $('.onboarding-workflow-hint-text').text(labels.createWorkflowHint + ' ');
                $('.onboarding-workflow-link').text(labels.createWorkflow);
                $('.onboarding-workflow-hint').removeClass('d-none');
            }
        }).catch(function (error) {
            showError(error.message);
        });
    });
}(jQuery));
