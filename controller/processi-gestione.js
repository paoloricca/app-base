$(function () {
    var languageContext = $('#LanguageContext').val();
    var contextMenus = {
        IT: {
            actions: 'Azioni',
            new: 'Nuovo',
            newProcess: 'Nuovo processo',
            newProcessIn: 'Nuovo processo in ',
            noParent: 'Nessun processo padre',
            edit: 'Modifica',
            editProcess: 'Modifica processo',
            customActions: 'Azioni',
            noCustomActions: 'Non sono disponibili azioni.',
            delete: 'Elimina',
            deleteReferenceWarning: 'Non è possibile eliminare il processo perché è collegato a uno o più elementi presenti nel sistema.',
            cancel: 'Annulla',
            description: 'Descrizione'
        },
        GB: {
            actions: 'Actions',
            new: 'New',
            newProcess: 'New process',
            newProcessIn: 'New process in ',
            noParent: 'No parent process',
            edit: 'Edit',
            editProcess: 'Edit process',
            customActions: 'Actions',
            noCustomActions: 'No actions are available.',
            delete: 'Delete',
            deleteReferenceWarning: 'The process cannot be deleted because it is linked to one or more items in the system.',
            cancel: 'Cancel',
            description: 'Description'
        },
        ES: {
            actions: 'Acciones',
            new: 'Nuevo',
            newProcess: 'Nuevo proceso',
            newProcessIn: 'Nuevo proceso en ',
            noParent: 'Sin proceso padre',
            edit: 'Editar',
            editProcess: 'Editar proceso',
            customActions: 'Acciones',
            noCustomActions: 'No hay acciones disponibles.',
            delete: 'Eliminar',
            deleteReferenceWarning: 'No se puede eliminar el proceso porque está vinculado a uno o más elementos del sistema.',
            cancel: 'Cancelar',
            description: 'Descripción'
        },
        CN: {
            actions: '操作',
            new: '新建',
            newProcess: '新建流程',
            newProcessIn: '在此处新建流程：',
            noParent: '无父流程',
            edit: '修改',
            editProcess: '编辑流程',
            customActions: '操作',
            noCustomActions: '没有可用操作。',
            delete: '刪除',
            deleteReferenceWarning: '无法删除此流程，因为它与系统中的一个或多个项目相关联。',
            cancel: '取消',
            description: '描述'
        }
    };

    var emptyStateTexts = {
        IT: {
            title: 'Nessun processo ancora configurato',
            description: 'I processi sono i contenitori principali della tua organizzazione: creane uno per collegare i form dinamici, disegnare il workflow e generare la matrice RACI.',
            create: 'Crea il tuo primo processo',
            template: 'Attiva un modello predefinito',
            help: 'Non sai da dove iniziare? Scopri come funziona in 3 passaggi →',
            helpUrl: '/processi-create-from-scratch'
        },
        GB: {
            title: 'No process configured yet',
            description: 'Processes are the main containers of your organization: create one to connect dynamic forms, design the workflow and generate the RACI matrix.',
            create: 'Create your first process',
            template: 'Activate a predefined model',
            help: "Don't know where to start? Discover how it works in 3 steps →",
            helpUrl: '/processi-create-from-scratch'
        },
        ES: {
            title: 'Ningún proceso configurado aún',
            description: 'Los procesos son los contenedores principales de tu organización: crea uno para conectar formularios dinámicos, diseñar el flujo de trabajo y generar la matriz RACI.',
            create: 'Crea tu primer proceso',
            template: 'Activar un modelo predefinido',
            help: '¿No sabes por dónde empezar? Descubre cómo funciona en 3 pasos →',
            helpUrl: '/processi-create-from-scratch'
        },
        CN: {
            title: '尚未配置任何流程',
            description: '流程是组织的主要容器：创建一个以关联动态表单、设计工作流并生成 RACI 矩阵。',
            create: '创建你的首个流程',
            template: '启用预配置模板',
            help: '不知道从哪里开始？了解如何在 3 步内运作 →',
            helpUrl: '/processi-create-from-scratch'
        }
    }[languageContext];

    if (!contextMenus[languageContext]) {
        ShowError('Unsupported language context', 'processi-gestione');
        return;
    }

    var ControlProcessi = $('#processi-container');
    var $processDeleteModal = $('#processi-delete-modal');
    ControlProcessi.processi({
        dataUrl: '/processi-gestione/dati',
        selectionEnabled: false,
        contextMenu: contextMenus[languageContext]
    });

    /* Il contenitore della lista ha overflow-y:auto: il menu contestuale,
       posizionato in modo assoluto dentro la riga, verrebbe tagliato.
       Come in controller/dynamic-forms.js, all'apertura il menu viene
       spostato nel body e ripristinato al suo posto alla chiusura. */
    function getProcessContextTrigger($button) {
        var $menu = $button.closest('.processi-context-menu');
        var trigger = $menu.length ? $menu.data('dropdownTrigger') : null;
        if (trigger) {
            return trigger;
        }
        return $button.closest('.processo-context-dropdown')
            .find('[data-bs-toggle="dropdown"]')[0];
    }

    ControlProcessi.on('show.bs.dropdown.processi-context-menu', '.processo-context-dropdown', function (event) {
        var $group = $(this);
        var $menu = $group.children('.processi-context-menu');
        if (!$menu.length || $menu.data('dropdownOriginalParent')) {
            return;
        }

        $group.data('contextMenu', $menu);
        $menu.data({
            dropdownOriginalParent: $menu.parent(),
            dropdownOriginalNextSibling: $menu.next()[0] || null,
            dropdownTrigger: event.relatedTarget ||
                $group.find('[data-bs-toggle="dropdown"]')[0]
        });
        $menu.appendTo(document.body);
    });
    ControlProcessi.on('hidden.bs.dropdown.processi-context-menu', '.processo-context-dropdown', function () {
        var $group = $(this);
        var $menu = $group.data('contextMenu');
        if (!$menu || !$menu.length) {
            return;
        }

        var originalParent = $menu.data('dropdownOriginalParent');
        if (originalParent && originalParent.length) {
            var nextSibling = $menu.data('dropdownOriginalNextSibling');
            if (nextSibling && nextSibling.parentNode === originalParent[0]) {
                $menu.insertBefore(nextSibling);
            } else {
                $menu.appendTo(originalParent);
            }
        }
        $menu.removeData('dropdownOriginalParent dropdownOriginalNextSibling dropdownTrigger');
        $group.removeData('contextMenu');
    });
    ControlProcessi.on('scroll.processi-context-menu', function () {
        /* con il menu spostato nel body lo scroll del contenitore
           lo scollegherebbe visivamente dal pulsante */
        var dropdownButton = ControlProcessi
            .find('.processi-context-trigger[aria-expanded="true"]')[0];
        if (dropdownButton) {
            bootstrap.Dropdown.getOrCreateInstance(dropdownButton).hide();
        }
    });

    var $processiEmptyState = $('#processi-empty-state');

    /* imposta i testi dello stato vuoto */
    $processiEmptyState.find('.processi-empty-title').text(emptyStateTexts.title);
    $processiEmptyState.find('.processi-empty-description').text(emptyStateTexts.description);
    $processiEmptyState.find('.processi-empty-create span').text(emptyStateTexts.create);
    $processiEmptyState.find('.processi-empty-template span').text(emptyStateTexts.template);
    $processiEmptyState.find('.processi-empty-help-link').text(emptyStateTexts.help)
        .attr('href', emptyStateTexts.helpUrl);

    var $processEditModal = $('#processi-edit-modal');
    var $processEditForm = $processEditModal.find('#processi-edit-form');
    var $processEditLoading = $processEditModal.find('.processi-edit-loading');
    var $descriptionControl = $processEditModal.find('.processi-edit-description-control');
    $descriptionControl.multiLanguageTextBox({
        Title: null,
        Label: contextMenus[languageContext].description,
        Id: 'ProcessiDescription',
        LanguageContext: languageContext,
        languages: [
            { code: 'IT', title: 'Italiano' },
            { code: 'GB', title: 'English' },
            { code: 'ES', title: 'Español' },
            { code: 'CN', title: '中文' }
        ],
        modalToBody: true
    });
    var $descriptionEditorModal = $descriptionControl.data('mltextbox').$cultureModal;
    var $descriptionInput = $descriptionControl.find('#txt-culture-edit-ProcessiDescription');
    var descriptionMaxLength = languageContext === 'IT' ? 30 : 50;
    $descriptionInput.prop('required', false);
    $descriptionEditorModal.find('.lang-input').removeAttr('required');
    $descriptionEditorModal.find('#text-ProcessiDescription_IT').attr('maxlength', 30);
    $descriptionEditorModal.find('.lang-input:not([data-lang="IT"])').attr('maxlength', 50);
    $descriptionInput.attr('maxlength', descriptionMaxLength);
    $descriptionControl.find('.label-title-ProcessiDescription')
        .removeClass('text-primary f-roboto-b')
        .addClass('form-label mb-0 processi-structure-title processi-required-label');
    function updateDescriptionValidity() {
        var currentDescription = $descriptionEditorModal
            .find('#text-ProcessiDescription_' + languageContext).val() || '';
        var isValid = currentDescription.trim().length > 0 &&
            currentDescription.trim().length <= descriptionMaxLength;
        $descriptionInput
            .toggleClass('is-invalid', !isValid)
            .toggleClass('is-valid', isValid);
        return isValid;
    }
    $descriptionControl.on('valueChanged.processi-edit-required', updateDescriptionValidity);
    $descriptionInput.on('input.processi-edit-required change.processi-edit-required', updateDescriptionValidity);
    $descriptionEditorModal.on('input.processi-edit-required', '.lang-input', function () {
        updateDescriptionValidity();
    });
    updateDescriptionValidity();
    $processEditModal.find('#processi-edit-parent').on(
        'change.processi-edit-required',
        function () {
            if (this.checkValidity()) {
                $(this).removeClass('is-invalid');
            }
        }
    );
    var $menuSwitch = $processEditModal.find('#processi-edit-IsMenu');
    var $moduleFields = $processEditModal.find('.processi-module-fields');
    var $areaValue = $processEditModal.find('.processi-edit-area-value');
    var rootAreaTexts = {
        IT: 'Livello principale',
        GB: 'Main level',
        ES: 'Nivel principal',
        CN: '主级别'
    };
    function setAreaBadge(text) {
        $areaValue.text(text || rootAreaTexts[languageContext]);
    }
    var $processSwitch = $processEditModal.find('#processi-edit-IsProcess');
    var $modelFields = $processEditModal.find('.processi-edit-model-fields');
    var $modelSelect = $processEditModal.find('#processi-edit-model');
    var $versionSelect = $processEditModal.find('#processi-edit-version');
    var processModelsLoaded = false;
    var processModelsLoading = false;
    var processVersionRequestId = 0;
    var processSelectorText = {
        IT: {
            selectVersion: 'Seleziona una versione',
            loading: 'Caricamento...',
            noVersions: 'Nessuna versione disponibile',
            emptyVersionDate: 'Vuota',
            versionWithoutFields: 'La versione selezionata non contiene campi collegati. Seleziona una versione con campi collegati prima di salvare.'
        },
        GB: {
            selectVersion: 'Select a version',
            loading: 'Loading...',
            noVersions: 'No versions available',
            emptyVersionDate: 'Empty',
            versionWithoutFields: 'The selected version has no linked fields. Select a version with linked fields before saving.'
        },
        ES: {
            selectVersion: 'Seleccione una versión',
            loading: 'Cargando...',
            noVersions: 'No hay versiones disponibles',
            emptyVersionDate: 'Vacía',
            versionWithoutFields: 'La versión seleccionada no tiene campos vinculados. Seleccione una versión con campos vinculados antes de guardar.'
        },
        CN: {
            selectVersion: '选择版本',
            loading: '正在加载...',
            noVersions: '没有可用版本',
            emptyVersionDate: '空',
            versionWithoutFields: '所选版本没有关联字段。请先选择包含关联字段的版本，然后再保存。'
        }
    }[languageContext];

    function updateProcessModelValidity() {
        var isRequired = $processSwitch.prop('checked');
        var hasModel = !!$modelSelect.val();
        var hasVersion = !!$versionSelect.val() && !$versionSelect.prop('disabled');

        $modelSelect.prop('required', isRequired)
            .toggleClass('is-invalid', isRequired && !hasModel)
            .toggleClass('is-valid', isRequired && hasModel);
        $versionSelect.prop('required', isRequired)
            .toggleClass('is-invalid', isRequired && !hasVersion)
            .toggleClass('is-valid', isRequired && hasVersion);
        $modelFields.find('label[for="processi-edit-model"], label[for="processi-edit-version"]')
            .toggleClass('processi-required-label', isRequired);

        return !isRequired || (hasModel && hasVersion);
    }

    function parseVersionDate(value) {
        if (!value) {
            return null;
        }
        var text = String(value);
        var naive = text.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?Z?$/);
        if (naive) {
            return new Date(
                Number(naive[1]), Number(naive[2]) - 1, Number(naive[3]),
                Number(naive[4]), Number(naive[5]), Number(naive[6] || 0)
            );
        }
        var date = new Date(text);
        return isNaN(date.getTime()) ? null : date;
    }

    function formatVersionDateLabel(value) {
        var date = parseVersionDate(value);
        if (!date) {
            return ' (' + processSelectorText.emptyVersionDate + ')';
        }
        var locales = { IT: 'it-IT', GB: 'en-GB', ES: 'es-ES', CN: 'zh-CN' };
        return ' (' + new Intl.DateTimeFormat(
            locales[languageContext],
            { dateStyle: 'short', timeStyle: 'short' }
        ).format(date) + ')';
    }

    function setVersionPlaceholder(text) {
        $versionSelect.empty().append($('<option>', {
            value: '',
            text: text || processSelectorText.selectVersion
        }));
    }

    function loadProcessVersions(modelId, selectedVersionId) {
        var requestId = ++processVersionRequestId;
        setVersionPlaceholder(processSelectorText.loading);
        $versionSelect.prop('disabled', true);
        updateProcessModelValidity();
        if (!modelId) {
            setVersionPlaceholder();
            updateProcessModelValidity();
            return;
        }

        $.get('/processi-gestione/modelli/' + encodeURIComponent(modelId) + '/versioni')
            .done(function (response) {
                if (requestId !== processVersionRequestId ||
                    String($modelSelect.val() || '') !== String(modelId)) {
                    return;
                }
                if (!response || response.status !== 'OK') {
                    showCustomActionError(
                        response && response.error ? response.error : 'Invalid versions response',
                        'processi-gestione.loadModelVersions'
                    );
                    setVersionPlaceholder();
                    updateProcessModelValidity();
                    return;
                }

                setVersionPlaceholder(
                    response.data.length ? processSelectorText.selectVersion : processSelectorText.noVersions
                );
                response.data.forEach(function (version) {
                    var $option = $('<option>', {
                        value: version.IDVersione,
                        text: version.Numero + formatVersionDateLabel(version.DataVersione)
                    }).data('dataIstanza', version.DataIstanza);
                    $versionSelect.append($option);
                });
                $versionSelect.prop('disabled', !response.data.length);
                if (selectedVersionId != null) {
                    $versionSelect.val(String(selectedVersionId));
                }
                updateProcessModelValidity();
            })
            .fail(function (xhr, status, errorThrown) {
                if (requestId !== processVersionRequestId) {
                    return;
                }
                showCustomActionError(errorThrown || status, 'processi-gestione.loadModelVersions');
                setVersionPlaceholder();
                updateProcessModelValidity();
            });
    }

    function loadProcessModels(selectedModelId, selectedVersionId) {
        if (selectedModelId !== undefined) {
            $modelSelect.data('selectedModel', selectedModelId);
        }
        if (selectedVersionId !== undefined) {
            $versionSelect.data('selectedVersion', selectedVersionId);
        }

        if (processModelsLoaded) {
            var modelId = $modelSelect.data('selectedModel');
            var versionId = $versionSelect.data('selectedVersion');
            $modelSelect.val(modelId == null ? '' : String(modelId));
            loadProcessVersions(modelId, versionId);
            return;
        }
        if (processModelsLoading) {
            return;
        }

        processModelsLoading = true;
        $modelSelect.prop('disabled', true);
        $.get('/processi-gestione/modelli')
            .done(function (response) {
                if (!response || response.status !== 'OK') {
                    showCustomActionError(
                        response && response.error ? response.error : 'Invalid models response',
                        'processi-gestione.loadModels'
                    );
                    return;
                }

                response.data.forEach(function (model) {
                    $modelSelect.append($('<option>', {
                        value: model.IDModello,
                        text: model.IDModello + ' - ' + (model.Description || '')
                    }));
                });
                processModelsLoaded = true;
                var modelId = $modelSelect.data('selectedModel');
                var versionId = $versionSelect.data('selectedVersion');
                $modelSelect.val(modelId == null ? '' : String(modelId));
                loadProcessVersions(modelId, versionId);
                updateProcessModelValidity();
            })
            .fail(function (xhr, status, errorThrown) {
                showCustomActionError(errorThrown || status, 'processi-gestione.loadModels');
            })
            .always(function () {
                processModelsLoading = false;
                $modelSelect.prop('disabled', false);
                updateProcessModelValidity();
            });
    }

    $menuSwitch.on('change.processi-structure', function () {
        if (this.checked) {
            $processSwitch.prop('checked', false).trigger('change.processi-structure-off');
            $moduleFields.hide();
            $modelFields.hide();
            $modelSelect.prop('required', false).removeClass('is-valid is-invalid');
            $versionSelect.prop('required', false).removeClass('is-valid is-invalid');
        }
    });
    $processSwitch.on('change.processi-models', function () {
        if (this.checked) {
            $menuSwitch.prop('checked', false);
        }
        $moduleFields.toggle(this.checked);
        $modelFields.toggle(this.checked);
        updateProcessModelValidity();
        if (this.checked) {
            loadProcessModels();
            $modelSelect.focus();
        } else {
            $modelSelect.prop('required', false).removeClass('is-valid is-invalid');
            $versionSelect.prop('required', false).removeClass('is-valid is-invalid');
            $modelFields.find('label').removeClass('processi-required-label');
        }
    });
    $modelSelect.on('change.processi-models', function () {
        $modelSelect.data('selectedModel', this.value || null);
        $versionSelect.removeData('selectedVersion');
        updateProcessModelValidity();
        loadProcessVersions(this.value, null);
    });
    $versionSelect.on('change.processi-models', updateProcessModelValidity);
    updateProcessModelValidity();

    var $workflowSwitch = $processEditModal.find('#processi-edit-HasWorkflow');
    var $workflowFields = $processEditModal.find('.processi-edit-workflow-fields');
    var $workflowSelect = $processEditModal.find('#processi-edit-workflow');
    var $workflowVersionSelect = $processEditModal.find('#processi-edit-workflow-version');
    var workflowsLoaded = false;
    var workflowsLoading = false;
    var workflowVersionRequestId = 0;

    function updateWorkflowValidity() {
        var isRequired = $workflowSwitch.prop('checked');
        var hasWorkflow = !!$workflowSelect.val();
        var hasVersion = !!$workflowVersionSelect.val() && !$workflowVersionSelect.prop('disabled');

        $workflowSelect.prop('required', isRequired)
            .toggleClass('is-invalid', isRequired && !hasWorkflow)
            .toggleClass('is-valid', isRequired && hasWorkflow);
        $workflowVersionSelect.prop('required', isRequired)
            .toggleClass('is-invalid', isRequired && !hasVersion)
            .toggleClass('is-valid', isRequired && hasVersion);
        $workflowFields.find('label').toggleClass('processi-required-label', isRequired);

        return !isRequired || (hasWorkflow && hasVersion);
    }

    function setWorkflowVersionPlaceholder(text) {
        $workflowVersionSelect.empty().append($('<option>', {
            value: '',
            text: text || processSelectorText.selectVersion
        }));
    }

    function workflowVersionLabel(version) {
        return version.Numero + formatVersionDateLabel(version.DataVersione);
    }

    function loadWorkflowVersions(workflowId, selectedVersionId) {
        var requestId = ++workflowVersionRequestId;
        setWorkflowVersionPlaceholder(workflowId ? processSelectorText.loading : null);
        $workflowVersionSelect.prop('disabled', true);
        updateWorkflowValidity();
        if (!workflowId) {
            return;
        }

        $.get('/processi-gestione/workflow/' + encodeURIComponent(workflowId) + '/versioni')
            .done(function (response) {
                if (requestId !== workflowVersionRequestId) {
                    return;
                }
                if (!response || response.status !== 'OK') {
                    showCustomActionError(
                        response && response.error ? response.error : 'Invalid versions response',
                        'processi-gestione.loadWorkflowVersions'
                    );
                    setWorkflowVersionPlaceholder();
                    updateWorkflowValidity();
                    return;
                }

                setWorkflowVersionPlaceholder(
                    response.data.length ? processSelectorText.selectVersion : processSelectorText.noVersions
                );
                response.data.forEach(function (version) {
                    $workflowVersionSelect.append($('<option>', {
                        value: version.IDVersioneWorkflow,
                        text: workflowVersionLabel(version)
                    }));
                });
                $workflowVersionSelect.prop('disabled', !response.data.length);
                if (selectedVersionId != null) {
                    $workflowVersionSelect.val(String(selectedVersionId));
                }
                updateWorkflowValidity();
            })
            .fail(function (xhr, status, errorThrown) {
                if (requestId !== workflowVersionRequestId) {
                    return;
                }
                showCustomActionError(errorThrown || status, 'processi-gestione.loadWorkflowVersions');
                setWorkflowVersionPlaceholder();
                updateWorkflowValidity();
            });
    }

    function applySelectedWorkflow() {
        var workflowId = $workflowSelect.data('selectedWorkflow');
        $workflowSelect.val(workflowId == null ? '' : String(workflowId));
        loadWorkflowVersions(
            $workflowSelect.val() || null,
            $workflowVersionSelect.data('selectedVersion')
        );
    }

    function loadWorkflows() {
        if (workflowsLoaded) {
            applySelectedWorkflow();
            return;
        }
        if (workflowsLoading) {
            return;
        }

        workflowsLoading = true;
        $workflowSelect.prop('disabled', true);
        $.get('/processi-gestione/workflow')
            .done(function (response) {
                if (!response || response.status !== 'OK') {
                    showCustomActionError(
                        response && response.error ? response.error : 'Invalid workflows response',
                        'processi-gestione.loadWorkflows'
                    );
                    return;
                }

                response.data.forEach(function (workflow) {
                    $workflowSelect.append($('<option>', {
                        value: workflow.IDWorkflow,
                        text: workflow.IDWorkflow + ' - ' + (workflow.Description || '')
                    }));
                });
                workflowsLoaded = true;
                applySelectedWorkflow();
            })
            .fail(function (xhr, status, errorThrown) {
                showCustomActionError(errorThrown || status, 'processi-gestione.loadWorkflows');
            })
            .always(function () {
                workflowsLoading = false;
                $workflowSelect.prop('disabled', false);
                updateWorkflowValidity();
            });
    }

    $workflowSwitch.on('change.processi-workflow', function () {
        $workflowFields.toggle(this.checked);
        updateWorkflowValidity();
        if (this.checked) {
            loadWorkflows();
        } else {
            $workflowSelect.prop('required', false).removeClass('is-valid is-invalid');
            $workflowVersionSelect.prop('required', false).removeClass('is-valid is-invalid');
            $workflowFields.find('label').removeClass('processi-required-label');
        }
    });
    $workflowSelect.on('change.processi-workflow', function () {
        $workflowSelect.data('selectedWorkflow', this.value || null);
        $workflowVersionSelect.removeData('selectedVersion');
        loadWorkflowVersions(this.value || null, null);
    });
    $workflowVersionSelect.on('change.processi-workflow', updateWorkflowValidity);

    var $customActionsModal = $('#processi-custom-actions-modal');
    var $customActionsList = $customActionsModal.find('.processi-custom-actions-list');
    var $customActionsLoading = $customActionsModal.find('.processi-custom-actions-loading');
    var $cultureControl = $('#processi-action-culture-control');
    $cultureControl.multiLanguageTextBox({
        Title: null,
        Label: '',
        Id: 'ProcessiCustomAction',
        LanguageContext: languageContext,
        languages: [
            { code: 'IT', title: 'Italiano' },
            { code: 'GB', title: 'English' },
            { code: 'ES', title: 'Español' },
            { code: 'CN', title: '中文' }
        ]
    });
    $cultureControl.find('.label-title-ProcessiCustomAction').hide();
    $cultureControl.children('.input-group').hide();
    var $cultureModal = $cultureControl.find('.container-culture-textbox-edit');
    var reopenActionsModalAfterTranslation = false;
    $cultureModal.on('hidden.bs.modal', function () {
        if (reopenActionsModalAfterTranslation) {
            reopenActionsModalAfterTranslation = false;
            bootstrap.Modal.getOrCreateInstance($customActionsModal[0]).show();
        }
    });

    function showCustomActionError(error, sender) {
        ShowError(error && error.message ? error.message : error, error && error.sender ? error.sender : sender);
    }

    function showProcessDeleteError(error, sender) {
        var showError = function () {
            showCustomActionError(error, sender);
        };
        if ($processDeleteModal.hasClass('show')) {
            $processDeleteModal.one('hidden.bs.modal', showError);
            bootstrap.Modal.getOrCreateInstance($processDeleteModal[0]).hide();
        } else {
            showError();
        }
    }

    var $processiManagementLayout = $('#processi-management-layout');

    function isSystemProcess(process) {
        return !!process && (process.IsSystemConfiguration === true ||
            process.IsSystemConfiguration === 1 ||
            process.IsSystemConfiguration === '1');
    }

    /* Mostra/nasconde il pannello di stato vuoto quando non ci sono processi.
       Il layout a due pannelli (menu operativo + guida) è visibile solo
       quando esistono processi del cliente oltre a quelli di sistema. */
    function updateEmptyState(processiData) {
        var hasClientProcesses = Array.isArray(processiData) &&
            processiData.some(function (process) {
                return !isSystemProcess(process);
            });
        var isEmpty = !processiData || processiData.length === 0;
        if (isEmpty) {
            ControlProcessi.addClass('processi-empty-mode');
            $processiManagementLayout.addClass('d-none');
            $processiEmptyState.removeClass('d-none').show();
        } else {
            ControlProcessi.removeClass('processi-empty-mode');
            $processiEmptyState.hide();
            /* GetProcessiManagement esclude già i processi di sistema:
               con dati non vuoti il cliente ha processi propri, quindi il
               layout va sempre mostrato. $processiManagementLayout.toggleClass
               resta come salvaguardia se in futuro i dati includessero
               anche righe di sistema. */
            $processiManagementLayout.toggleClass('d-none', !hasClientProcesses);
        }
    }



    function loadCustomActions(processId) {
        $customActionsList.empty();
        $customActionsLoading.show();

        $.get('/processi-gestione/' + processId + '/azioni')
            .done(function (response) {
                if (response.status === 'ERR') {
                    showCustomActionError(response.error, 'processi-gestione.loadCustomActions');
                    return;
                }

                if (!response.data.length) {
                    $('<div>', {
                        class: 'text-secondary p-2',
                        text: contextMenus[languageContext].noCustomActions
                    }).appendTo($customActionsList);
                    return;
                }

                $.get('/controls/ui/control.ui.processo.azione-custom.ejs?' + Date.now())
                    .done(function (template) {
                        response.data.forEach(function (processoAzione) {
                            $customActionsList.append(ejs.render(template, {
                                processoAzione,
                                LanguageContext: languageContext
                            }));
                        });
                    })
                    .fail(function (xhr, status, errorThrown) {
                        showCustomActionError(errorThrown || status, 'processi-gestione.customActionTemplate');
                    });
            })
            .fail(function (xhr, status, errorThrown) {
                showCustomActionError(errorThrown || status, 'processi-gestione.loadCustomActions');
            })
            .always(function () {
                $customActionsLoading.hide();
            });
    }

    $(document).on('click.processi-custom-actions', '.processi-context-menu .processi-custom-actions', function () {
        var processId = $(this).data('idprocesso');
        $customActionsModal.find('.processi-custom-actions-process-name').text(
            $(this).data('process-description')
        );
        $customActionsModal.data('idprocesso', processId);
        bootstrap.Modal.getOrCreateInstance($customActionsModal[0]).show();
        loadCustomActions(processId);
    });

    $(document).on('click.processi-delete', '.processi-context-menu .processi-delete', function (event) {
        event.preventDefault();
        event.stopPropagation();
        var $deleteButton = $(this);
        var dropdownButton = getProcessContextTrigger($deleteButton);
        if (dropdownButton) {
            bootstrap.Dropdown.getOrCreateInstance(dropdownButton).hide();
        }
        $processDeleteModal.data('processId', $deleteButton.data('idprocesso'));
        $processDeleteModal.find('.processi-delete-process-description')
            .text($deleteButton.data('process-description'));
        bootstrap.Modal.getOrCreateInstance($processDeleteModal[0]).show();
    });

    $processDeleteModal.find('.processi-delete-confirm').on('click', function () {
        var $confirmButton = $(this);
        if ($confirmButton.prop('disabled')) {
            return;
        }
        $confirmButton.prop('disabled', true);
        $.ajax({
            url: '/processi-gestione/' + $processDeleteModal.data('processId'),
            type: 'DELETE'
        }).done(function (response) {
            if (response.status === 'ERR') {
                if (response.error && response.error.code === 'PROCESS_HAS_REFERENCES') {
                    showProcessDeleteError(
                        contextMenus[languageContext].deleteReferenceWarning,
                        'processi-gestione.deleteProcess'
                    );
                } else {
                    showProcessDeleteError(response.error, 'processi-gestione.deleteProcess');
                }
                return;
            }

            bootstrap.Modal.getOrCreateInstance($processDeleteModal[0]).hide();
            ControlProcessi.find('.processi-list').empty();
            ControlProcessi.processi.load(null, ControlProcessi, updateEmptyState);
        }).fail(function (xhr, status, errorThrown) {
            showProcessDeleteError(errorThrown || status, 'processi-gestione.deleteProcess');
        }).always(function () {
            $confirmButton.prop('disabled', false);
        });
    });

    function loadProcessForEdit(processId) {
        $processEditModal.data('mode', 'edit');
        $processEditModal.find('.processi-edit-title-label')
            .text(contextMenus[languageContext].editProcess);
        $processEditLoading.show();
        $processEditModal.find('.processi-edit-fields').hide();
        bootstrap.Modal.getOrCreateInstance($processEditModal[0]).show();
        $.when(
            $.get('/processi-gestione/' + processId),
            $.get('/processi-gestione/' + processId + '/padri')
        )
            .done(function (processResult, parentResult) {
                var processResponse = Array.isArray(processResult) ? processResult[0] : processResult;
                var parentResponse = Array.isArray(parentResult) ? parentResult[0] : parentResult;
                if (!processResponse || !parentResponse) {
                    showCustomActionError('Invalid process response', 'processi-gestione.loadProcess');
                    return;
                }
                if (processResponse.status === 'ERR') {
                    showCustomActionError(processResponse.error, 'processi-gestione.loadProcess');
                    return;
                }
                if (parentResponse.status === 'ERR') {
                    showCustomActionError(parentResponse.error, 'processi-gestione.loadProcessParents');
                    return;
                }

                var process = processResponse.data;
                $processEditModal.data('processId', process.IDProcesso);
                var $parentSelect = $processEditModal.find('#processi-edit-parent');
                $parentSelect.prop('required', false).removeClass('is-invalid');
                $processEditModal.find('.processi-edit-parent-label').removeClass('processi-required-label');
                $parentSelect.prop('disabled', false).empty().append($('<option>', {
                    value: '',
                    text: contextMenus[languageContext].noParent
                }));
                $parentSelect.find('option:not(:first)').remove();
                parentResponse.data.forEach(function (parent) {
                    $('<option>', {
                        value: parent.IDProcesso,
                        text: parent.IDProcesso + ' - ' + parent.Description +
                            (parent.ParentDescription ? ' (' + parent.ParentDescription + ')' : '')
                    }).appendTo($parentSelect);
                });
                var selectedParentOption = parentResponse.data.filter(function (parent) {
                    return String(parent.IDProcesso) === String(process.IDProcessoParent);
                })[0];
                if (process.IDProcessoParent != null && !selectedParentOption) {
                    selectedParentOption = {
                        IDProcesso: process.IDProcessoParent,
                        Description: String(process.IDProcessoParent)
                    };
                    $('<option>', {
                        value: selectedParentOption.IDProcesso,
                        text: selectedParentOption.IDProcesso + ' - ' + selectedParentOption.Description
                    }).appendTo($parentSelect);
                }
                $parentSelect.val(process.IDProcessoParent == null ? '' : String(process.IDProcessoParent));
                setAreaBadge(process.IDProcessoParent == null ? null :
                    (selectedParentOption ? selectedParentOption.Description : String(process.IDProcessoParent)));
                $processEditModal.find('#processi-edit-order').val(process.Ordine == null ? '' : process.Ordine);
                $processEditModal.find('#processi-edit-IsPublic').prop('disabled', false);
                $processEditModal.find('.processi-edit-bit').each(function () {
                    var value = process[$(this).data('field')];
                    $(this).prop('checked', value === true || value === 1 || value === '1');
                });
                if ($processSwitch.prop('checked')) {
                    $menuSwitch.prop('checked', false);
                }
                var processIsEnabled = process.IsProcess === true ||
                    process.IsProcess === 1 || process.IsProcess === '1';
                processVersionRequestId++;
                $modelSelect.data('selectedModel', process.IDModello);
                $versionSelect.data('selectedVersion', process.IDVersione);
                $modelSelect.val(
                    processModelsLoaded && process.IDModello != null
                        ? String(process.IDModello)
                        : ''
                );
                setVersionPlaceholder();
                $versionSelect.prop('disabled', true);
                $processSwitch.trigger('change');
                if (!processIsEnabled && process.IDModello != null) {
                    loadProcessModels(process.IDModello, process.IDVersione);
                }
                workflowVersionRequestId++;
                $workflowSelect.data('selectedWorkflow', process.IDWorkflow);
                $workflowVersionSelect.data('selectedVersion', process.IDVersioneWorkflow);
                $workflowSelect.val('');
                setWorkflowVersionPlaceholder();
                $workflowVersionSelect.prop('disabled', true);
                $workflowSwitch.trigger('change');
                $descriptionControl.multiLanguageTextBox('load', {
                    IT: process.Text_IT || process.Descrizione || '',
                    GB: process.Text_GB || '',
                    ES: process.Text_ES || '',
                    CN: process.Text_CN || ''
                });
                updateDescriptionValidity();
                $processEditModal.find('.processi-edit-description-title').text(
                    process['Text_' + languageContext] || process.Descrizione
                );
                $processEditModal.data('initialParentId', process.IDProcessoParent);
                $processEditModal.find('.processi-edit-fields').show();
                bootstrap.Modal.getOrCreateInstance($processEditModal[0]).show();
            })
            .fail(function (xhr, status, errorThrown) {
                showCustomActionError(errorThrown || status, 'processi-gestione.loadProcess');
            })
            .always(function () {
                $processEditLoading.hide();
            });
    }

    function createProcessForParent(parentId, parentDescription, parentParentDescription) {
        var $parentSelect = $processEditModal.find('#processi-edit-parent');
        var hasParent = parentId != null;
        $processEditModal.data('mode', 'create').removeData('processId');
        $parentSelect.prop('required', hasParent).prop('disabled', false).removeClass('is-invalid');
        $processEditModal.find('.processi-edit-parent-label')
            .toggleClass('processi-required-label', hasParent);
        $processEditModal.find('.processi-edit-title-label')
            .text(hasParent
                ? contextMenus[languageContext].newProcessIn
                : contextMenus[languageContext].newProcess);
        $processEditModal.find('.processi-edit-description-title').text(
            hasParent
                ? parentDescription + (parentParentDescription ? ' (' + parentParentDescription + ')' : '')
                : ''
        );
        $parentSelect.find('option:not(:first)').remove();
        $parentSelect.val('');
        if (hasParent) {
            $parentSelect.append($('<option>', {
                value: parentId,
                text: parentId + ' - ' + parentDescription
            })).val(String(parentId)).prop('disabled', true);
        }
        $descriptionControl.multiLanguageTextBox('load', {
            IT: '',
            GB: '',
            ES: '',
            CN: ''
        });
        updateDescriptionValidity();
        setAreaBadge(hasParent ? parentDescription : null);
        $processEditModal.find('#processi-edit-order').val('');
        $processEditModal.find('.processi-edit-bit').prop('checked', false);
        $menuSwitch.prop('checked', true);
        $processEditModal.find('#processi-edit-IsPublic').prop('checked', true).prop('disabled', true);
        $moduleFields.hide();
        processVersionRequestId++;
        $modelSelect.removeData('selectedModel').val('');
        $versionSelect.removeData('selectedVersion');
        setVersionPlaceholder();
        $versionSelect.prop('disabled', true);
        $modelFields.hide();
        $processSwitch.trigger('change');
        workflowVersionRequestId++;
        $workflowSelect.removeData('selectedWorkflow').val('');
        $workflowVersionSelect.removeData('selectedVersion');
        setWorkflowVersionPlaceholder();
        $workflowVersionSelect.prop('disabled', true);
        $workflowFields.hide();
        $workflowSwitch.trigger('change');
        $processEditModal.find('.processi-edit-fields').show();
        $processEditLoading.hide();
        bootstrap.Modal.getOrCreateInstance($processEditModal[0]).show();
    }

    $(document).on('click.processi-new-root', '.processi-new-root', function () {
        createProcessForParent(null, null, null);
    });

    /* Azioni del pannello di stato vuoto */
    $processiEmptyState.on('click', '.processi-empty-create', function () {
        createProcessForParent(null, null, null);
    });
    $processiEmptyState.on('click', '.processi-empty-template', function () {
        window.location.href = '/onboarding/processes';
    });

    $(document).on('click.processi-new', '.processi-context-menu .processi-new', function (event) {
        event.preventDefault();
        event.stopPropagation();
        var $newButton = $(this);
        var dropdownButton = getProcessContextTrigger($newButton);
        if (dropdownButton) {
            bootstrap.Dropdown.getOrCreateInstance(dropdownButton).hide();
        }
        createProcessForParent(
            $newButton.data('idprocesso'),
            $newButton.data('process-description'),
            $newButton.data('parent-description')
        );
    });

    $(document).on('click.processi-quick-new', '.processi-quick-new', function (event) {
        event.preventDefault();
        event.stopPropagation();
        var $quickNewButton = $(this);
        createProcessForParent(
            $quickNewButton.data('idprocesso'),
            $quickNewButton.data('process-description'),
            $quickNewButton.data('parent-description')
        );
    });

    $(document).on('click.processi-edit', '.processi-context-menu .processi-edit', function (event) {
        event.preventDefault();
        event.stopPropagation();
        var $editButton = $(this);
        var dropdownButton = getProcessContextTrigger($editButton);
        if (dropdownButton) {
            bootstrap.Dropdown.getOrCreateInstance(dropdownButton).hide();
        }
        loadProcessForEdit($editButton.data('idprocesso'));
    });

    $processEditForm.on('submit', function (event) {
        event.preventDefault();
        var $saveButton = $processEditModal.find('.processi-edit-save');
        var descriptionInstance = $descriptionControl.data('mltextbox');
        descriptionInstance.refreshValues();
        var descriptions = descriptionInstance.getValues();
        if (!updateDescriptionValidity()) {
            bootstrap.Tab.getOrCreateInstance(
                $descriptionEditorModal.find(
                    '#tabs_ProcessiDescription_' + languageContext
                )[0]
            ).show();
            return;
        }

        if (!updateProcessModelValidity()) {
            $modelFields.find('.is-invalid:enabled').first().trigger('focus');
            return;
        }

        if (!updateWorkflowValidity()) {
            $workflowFields.find('.is-invalid:enabled').first().trigger('focus');
            return;
        }

        if ($processSwitch.prop('checked') && $versionSelect.val()) {
            var selectedVersionHasFields = $versionSelect.find(':selected').data('dataIstanza');
            if (selectedVersionHasFields == null || selectedVersionHasFields === '') {
                ShowError(
                    processSelectorText.versionWithoutFields,
                    'processi-gestione.saveProcess'
                );
                return;
            }
        }

        var $parentSelect = $processEditModal.find('#processi-edit-parent');
        if ($processEditModal.data('mode') === 'create' &&
            $parentSelect.prop('required') && !$parentSelect.val()) {
            $parentSelect.addClass('is-invalid');
            $parentSelect.trigger('focus');
            return;
        }

        if (!this.checkValidity()) {
            $(this).find(':invalid').first().addClass('is-invalid').trigger('focus');
            return;
        }

        var isModule = $processSwitch.prop('checked');
        var process = {
            IDProcessoParent: $processEditModal.find('#processi-edit-parent').val() || null,
            IDModello: isModule ? ($modelSelect.val() || null) : null,
            IDVersione: isModule ? ($versionSelect.val() || null) : null,
            IDWorkflow: isModule && $workflowSwitch.prop('checked') ? ($workflowSelect.val() || null) : null,
            IDVersioneWorkflow: isModule && $workflowSwitch.prop('checked') ? ($workflowVersionSelect.val() || null) : null,
            Descriptions: descriptions,
            PageUrl: null,
            PageUrlVendor: null,
            Parameters: null,
            ImageUrl: null,
            Ordine: $processEditModal.find('#processi-edit-order').val(),
            LinkedObject: null,
            ObjectName: null,
            ObjectPk: null,
            ObjectFk: null
        };
        $processEditModal.find('.processi-edit-bit').each(function () {
            process[$(this).data('field')] = $(this).prop('checked');
        });
        process.IsMenu = isModule ? true : process.IsMenu;
        process.IsProcess = isModule;
        if ($processEditModal.data('mode') === 'create') {
            process.IsSystemConfiguration = false;
            process.IsChannel = false;
            process.IsVendor = false;
        }

        if ($saveButton.prop('disabled')) {
            return;
        }
        $saveButton.prop('disabled', true);
        var isCreating = $processEditModal.data('mode') === 'create';
        $.ajax({
            url: isCreating
                ? '/processi-gestione'
                : '/processi-gestione/' + $processEditModal.data('processId'),
            type: isCreating ? 'POST' : 'PUT',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ Process: process })
        }).done(function (response) {
            if (response.status === 'ERR') {
                showCustomActionError(response.error, 'processi-gestione.saveProcess');
                return;
            }

            bootstrap.Modal.getOrCreateInstance($processEditModal[0]).hide();
            if (isCreating) {
                var parentId = process.IDProcessoParent == null
                    ? null
                    : Number(process.IDProcessoParent);
                var $parentContainer = parentId == null
                    ? $()
                    : ControlProcessi.find('.processo-' + parentId + '-container');
                if (parentId != null && $parentContainer.length) {
                    $parentContainer.children('[class^="processo-"][class$="-container"]').remove();
                    ControlProcessi.processi.load(parentId, ControlProcessi, function () {
                        /* children were just rendered at root level check not needed */
                    });
                } else {
                    ControlProcessi.find('.processi-list').empty();
                    ControlProcessi.processi.load(null, ControlProcessi, updateEmptyState);
                }
            } else {
                ControlProcessi.find('.processi-list').empty();
                ControlProcessi.processi.load(null, ControlProcessi, updateEmptyState);
            }
        }).fail(function (xhr, status, errorThrown) {
            showCustomActionError(errorThrown || status, 'processi-gestione.saveProcess');
        }).always(function () {
            $saveButton.prop('disabled', false);
        });
    });

    $customActionsList.on('change', '.processi-custom-action-toggle', function () {
        var toggle = this;
        var isMapped = $(toggle).prop('checked');
        var processId = $customActionsModal.data('idprocesso');
        var actionId = $(toggle).data('idazione');

        $(toggle).prop('disabled', true);
        $.ajax({
            url: '/processi-gestione/' + processId + '/azioni/' + actionId,
            type: 'PUT',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ IsMapped: isMapped })
        }).done(function (response) {
            if (response.status === 'ERR') {
                $(toggle).prop('checked', !isMapped);
                showCustomActionError(response.error, 'processi-gestione.setCustomAction');
            } else {
                $(toggle).closest('.d-flex').find('.processi-custom-action-translation')
                    .prop('disabled', !isMapped);
            }
        }).fail(function (xhr, status, errorThrown) {
            $(toggle).prop('checked', !isMapped);
            showCustomActionError(errorThrown || status, 'processi-gestione.setCustomAction');
        }).always(function () {
            $(toggle).prop('disabled', false);
        });
    });

    $customActionsList.on('click', '.processi-custom-action-translation', function () {
        var $button = $(this);
        var translations;
        try {
            translations = JSON.parse($button.attr('data-translations'));
        } catch (error) {
            showCustomActionError(error, 'processi-gestione.loadCustomActionTranslations');
            return;
        }

        $cultureControl.data('processId', $customActionsModal.data('idprocesso'));
        $cultureControl.data('actionId', $button.data('idazione'));
        $cultureControl.data('translationButton', $button);
        $cultureControl.multiLanguageTextBox('option', 'Label', $button.data('description'));
        $cultureControl.multiLanguageTextBox('load', translations);
        reopenActionsModalAfterTranslation = true;
        $customActionsModal.one('hidden.bs.modal', function () {
            $cultureControl.multiLanguageTextBox('show');
        });
        bootstrap.Modal.getOrCreateInstance($customActionsModal[0]).hide();
    });

    $cultureControl.find('.btn-confirm-container-culture-textbox-edit')
        .off('click')
        .on('click', function (event) {
            event.preventDefault();
            var $confirm = $(this);
            var instance = $cultureControl.data('mltextbox');
            instance.refreshValues();
            var translations = instance.getValues();
            var processId = $cultureControl.data('processId');
            var actionId = $cultureControl.data('actionId');

            if ($confirm.hasClass('disabled')) {
                return;
            }
            $confirm.addClass('disabled').attr('aria-disabled', 'true');
            $.ajax({
                url: '/processi-gestione/' + processId + '/azioni/' + actionId + '/traduzioni',
                type: 'PUT',
                contentType: 'application/json; charset=utf-8',
                data: JSON.stringify({ Translations: translations })
            }).done(function (response) {
                if (response.status === 'ERR') {
                    showCustomActionError(response.error, 'processi-gestione.saveCustomActionTranslations');
                    return;
                }

                var $translationButton = $cultureControl.data('translationButton');
                $translationButton
                    .attr('data-translations', JSON.stringify(translations))
                    .data('translations', translations);
                $translationButton.closest('.d-flex').find('label')
                    .text(translations[languageContext]);
                $translationButton
                    .attr('data-description', translations[languageContext])
                    .data('description', translations[languageContext]);
                $cultureControl.multiLanguageTextBox('load', translations);
                $cultureControl.multiLanguageTextBox('hide');
            }).fail(function (xhr, status, errorThrown) {
                showCustomActionError(errorThrown || status, 'processi-gestione.saveCustomActionTranslations');
            }).always(function () {
                $confirm.removeClass('disabled').removeAttr('aria-disabled');
            });
        });

    var onboardingParams = new URLSearchParams(window.location.search);
    if (onboardingParams.get('onboardingCreate') === '1') {
        createProcessForParent(null, null, null);
        var onboardingModelId = Number(onboardingParams.get('modelId'));
        var onboardingVersionId = Number(onboardingParams.get('modelVersionId'));
        if (Number.isSafeInteger(onboardingModelId) && onboardingModelId > 0 &&
            Number.isSafeInteger(onboardingVersionId) && onboardingVersionId > 0) {
            $modelSelect.data('selectedModel', onboardingModelId);
            $versionSelect.data('selectedVersion', onboardingVersionId);
            $processSwitch.prop('checked', true).trigger('change');
            loadProcessModels(onboardingModelId, onboardingVersionId);
        }

        var onboardingWorkflowId = Number(onboardingParams.get('workflowId'));
        var onboardingWorkflowVersionId = Number(onboardingParams.get('workflowVersionId'));
        if (Number.isSafeInteger(onboardingWorkflowId) && onboardingWorkflowId > 0 &&
            Number.isSafeInteger(onboardingWorkflowVersionId) && onboardingWorkflowVersionId > 0) {
            $workflowSelect.data('selectedWorkflow', onboardingWorkflowId);
            $workflowVersionSelect.data('selectedVersion', onboardingWorkflowVersionId);
            $workflowSwitch.prop('checked', true).trigger('change');
        }
    }

    ControlProcessi.processi.load(null, ControlProcessi, updateEmptyState);
});
