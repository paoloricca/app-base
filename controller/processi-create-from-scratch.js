(function () {
    var translations = {
        IT: {
            documentTitle: 'Crea il tuo ambiente di lavoro - DC WEB Platform',
            pageTitle: 'Crea il tuo ambiente di lavoro',
            pageSubtitle: 'Scopri come trasformare una procedura aziendale in un flusso operativo basato su ruoli, azioni e responsabilità.',
            processTag: 'Struttura & Controllo',
            processTitle: '1. Crea il tuo Processo',
            processDescription: "Definisci il processo con il nome già usato all'interno della tua organizzazione e stabilisci quali operazioni sono consentite — come consultare, inserire, modificare, eliminare o stampare. È il contenitore a cui colleghi i moduli da compilare (Form) e le regole di avanzamento (Workflow). Se hai più processi della stessa area, puoi raggrupparli sotto una voce unica per mantenere ordinato anche il menu operativo.",
            processFeatureOneTitle: 'Struttura multilivello:',
            processFeatureOne: 'raggruppa i processi correlati sotto una voce principale per mantenere il menu ordinato. In questo modo, ogni team potrà accedere solo a ciò che gli compete.',
            processFeatureTwoTitle: 'Controllo sulle azioni:',
            processFeatureTwo: "decidi quali operazioni consentire all'interno del processo (consultazione, modifica, stampa, ecc.). In questo modo eviti modifiche accidentali e garantisci una governance chiara su tutto il flusso di lavoro.",
            formTag: 'Dati & Campi Personalizzati',
            formTitle: '2. Disegna il Form Dinamico',
            formDescription: 'Costruisci il modulo da compilare dividendolo in sezioni su misura, con campi di testo, elenchi a scelta, date o spunte, e collegalo direttamente al processo appena creato. In questo modo raccogli solo le informazioni davvero utili, senza fogli sparsi o dati incompleti.',
            formFeatureOneTitle: 'Gestione autonoma:',
            formFeatureOne: 'aggiorna e personalizza i moduli in pochi clic, senza attendere interventi tecnici.',
            formFeatureTwoTitle: 'Dati suddivisi per sezioni:',
            formFeatureTwo: 'organizza le informazioni in blocchi chiari per rendere la compilazione rapida e priva di errori.',
            formFeatureThreeTitle: 'Visibilità flessibile:',
            formFeatureThree: 'decidi quali campi mostrare o nascondere in base al ruolo, così ogni collaboratore vede solo le informazioni di sua competenza.',
            formFeatureFourTitle: 'Integrazione diretta con il flusso:',
            formFeatureFour: 'colleghi il modulo direttamente al processo, così ogni campo configurato diventa subito utilizzabile nelle regole di avanzamento.',
            workflowTag: 'Flusso di lavoro & responsabilità',
            workflowTitle: '3. Configura il Workflow',
            workflowDescription: "Definisci i passaggi, stabilisci come si avanza da uno step all'altro, assegna i relativi responsabili, imposta le autorizzazioni su ogni fase e abbina il flusso operativo al processo. La mappa delle responsabilità (RACI) si genera in automatico, senza doverla compilare a mano.",
            workflowFeatureOneTitle: 'Configurazione intuitiva:',
            workflowFeatureOne: "disegna l'intero percorso operativo, dall'inizio alla fine del processo, configurando e collegando ogni fase direttamente nell'area di lavoro.",
            workflowFeatureTwoTitle: 'Ruoli e responsabilità sempre chiari:',
            workflowFeatureTwo: 'ottieni subito una mappa di chi esegue, approva o viene informato in ogni fase del processo, sempre aggiornata in automatico.',
            workflowFeatureThreeTitle: 'Controllo sui tempi di esecuzione:',
            workflowFeatureThree: 'quando necessario, imposta una durata minima e massima per ogni fase del flusso per monitorare i livelli di servizio (SLA) ed evitare rallentamenti.',
            workflowFeatureFourTitle: 'Documentazione certificata:',
            workflowFeatureFour: 'scarica in un clic (Excel o PDF) la struttura completa del flusso di lavoro, pronta per audit, controlli interni o condivisione con il team.',
            raciMatrix: 'MATRICE RACI GENERATA',
            ctaTitle: 'Pronto a iniziare?',
            ctaDescription: 'Crea ora il tuo primo processo partendo da zero oppure torna indietro per attivare un modello preconfigurato.',
            ctaAction: 'Inizia ora: Crea il tuo primo Processo',
            backToTemplates: 'Oppure torna alla scelta dei modelli predefiniti'
        },
        GB: {
            documentTitle: 'Create your work environment - DC WEB Platform',
            pageTitle: 'Create your work environment',
            pageSubtitle: 'Learn how to turn a business procedure into an operational workflow based on roles, actions and responsibilities.',
            processTag: 'Structure & Control',
            processTitle: '1. Create your process',
            processDescription: 'Define the process using the name already used in your organization and decide which operations are allowed, such as viewing, adding, editing, deleting or printing. It is the container for the forms to be completed and the workflow rules. If you have several processes in the same area, group them under one heading to keep the operations menu organized.',
            processFeatureOneTitle: 'Multi-level structure:',
            processFeatureOne: 'group related processes under a main heading to keep the menu organized. Each team can then access only what it needs.',
            processFeatureTwoTitle: 'Action control:',
            processFeatureTwo: 'decide which operations are allowed in the process (viewing, editing, printing, etc.). This prevents accidental changes and ensures clear governance across the workflow.',
            formTag: 'Data & Custom Fields',
            formTitle: '2. Design the dynamic form',
            formDescription: 'Build the form by dividing it into tailored sections with text fields, choice lists, dates or checkboxes, and link it directly to the process you just created. Collect only the information you need, without scattered documents or incomplete data.',
            formFeatureOneTitle: 'Self-service management:',
            formFeatureOne: 'update and customize forms in a few clicks, without waiting for technical support.',
            formFeatureTwoTitle: 'Data organized into sections:',
            formFeatureTwo: 'organize information into clear groups to make completion quick and error-free.',
            formFeatureThreeTitle: 'Flexible visibility:',
            formFeatureThree: 'choose which fields to show or hide by role, so each team member sees only the information they need.',
            formFeatureFourTitle: 'Direct workflow integration:',
            formFeatureFour: 'link the form directly to the process, making every configured field immediately available in workflow rules.',
            workflowTag: 'Workflow & Responsibilities',
            workflowTitle: '3. Configure the workflow',
            workflowDescription: 'Define the steps and how to move between them, assign owners, set permissions for each stage and connect the workflow to the process. The responsibility map (RACI) is generated automatically.',
            workflowFeatureOneTitle: 'Intuitive configuration:',
            workflowFeatureOne: 'design the complete operational journey and configure and connect each stage directly in the workspace.',
            workflowFeatureTwoTitle: 'Clear roles and responsibilities:',
            workflowFeatureTwo: 'instantly see who performs, approves or is informed at each stage, with the map kept up to date automatically.',
            workflowFeatureThreeTitle: 'Execution time control:',
            workflowFeatureThree: 'when needed, set minimum and maximum durations for each stage to monitor service levels (SLAs) and prevent delays.',
            workflowFeatureFourTitle: 'Audit-ready documentation:',
            workflowFeatureFour: 'download the complete workflow structure in Excel or PDF with one click, ready for audits, internal checks or sharing with your team.',
            raciMatrix: 'RACI MATRIX GENERATED',
            ctaTitle: 'Ready to get started?',
            ctaDescription: 'Create your first process from scratch now, or go back to activate a preconfigured template.',
            ctaAction: 'Get started: Create your first process',
            backToTemplates: 'Or go back to the preconfigured templates'
        },
        ES: {
            documentTitle: 'Crea tu entorno de trabajo - DC WEB Platform',
            pageTitle: 'Crea tu entorno de trabajo',
            pageSubtitle: 'Descubre cómo convertir un procedimiento empresarial en un flujo operativo basado en roles, acciones y responsabilidades.',
            processTag: 'Estructura y control',
            processTitle: '1. Crea tu proceso',
            processDescription: 'Define el proceso con el nombre que ya utiliza tu organización y establece qué operaciones están permitidas, como consultar, añadir, modificar, eliminar o imprimir. Es el contenedor al que se vinculan los formularios y las reglas de avance del flujo de trabajo. Si tienes varios procesos de la misma área, puedes agruparlos bajo una única entrada para mantener ordenado el menú operativo.',
            processFeatureOneTitle: 'Estructura multinivel:',
            processFeatureOne: 'agrupa los procesos relacionados bajo una entrada principal para mantener ordenado el menú. Así, cada equipo podrá acceder solo a lo que necesita.',
            processFeatureTwoTitle: 'Control de acciones:',
            processFeatureTwo: 'decide qué operaciones se permiten en el proceso (consulta, modificación, impresión, etc.). Así evitarás cambios accidentales y garantizarás una gestión clara del flujo de trabajo.',
            formTag: 'Datos y campos personalizados',
            formTitle: '2. Diseña el formulario dinámico',
            formDescription: 'Crea el formulario en secciones a medida, con campos de texto, listas de opciones, fechas o casillas, y vincúlalo directamente al proceso recién creado. Recopila solo la información necesaria, sin documentos dispersos ni datos incompletos.',
            formFeatureOneTitle: 'Gestión autónoma:',
            formFeatureOne: 'actualiza y personaliza los formularios en pocos clics, sin esperar asistencia técnica.',
            formFeatureTwoTitle: 'Datos organizados por secciones:',
            formFeatureTwo: 'organiza la información en bloques claros para que completar el formulario sea rápido y sin errores.',
            formFeatureThreeTitle: 'Visibilidad flexible:',
            formFeatureThree: 'decide qué campos mostrar u ocultar según el rol, para que cada colaborador vea solo la información que le corresponde.',
            formFeatureFourTitle: 'Integración directa con el flujo:',
            formFeatureFour: 'vincula el formulario al proceso para que cada campo configurado esté disponible en las reglas de avance.',
            workflowTag: 'Flujo de trabajo y responsabilidades',
            workflowTitle: '3. Configura el flujo de trabajo',
            workflowDescription: 'Define las etapas y cómo avanzar entre ellas, asigna responsables, establece permisos para cada fase y vincula el flujo operativo al proceso. El mapa de responsabilidades (RACI) se genera automáticamente.',
            workflowFeatureOneTitle: 'Configuración intuitiva:',
            workflowFeatureOne: 'diseña todo el recorrido operativo y configura y conecta cada etapa directamente en el área de trabajo.',
            workflowFeatureTwoTitle: 'Roles y responsabilidades claros:',
            workflowFeatureTwo: 'consulta quién ejecuta, aprueba o recibe información en cada fase, con el mapa siempre actualizado automáticamente.',
            workflowFeatureThreeTitle: 'Control de los tiempos de ejecución:',
            workflowFeatureThree: 'cuando sea necesario, establece una duración mínima y máxima para cada fase para supervisar los niveles de servicio (SLA) y evitar retrasos.',
            workflowFeatureFourTitle: 'Documentación lista para auditorías:',
            workflowFeatureFour: 'descarga con un clic la estructura completa del flujo en Excel o PDF, lista para auditorías, controles internos o para compartir con el equipo.',
            raciMatrix: 'MATRIZ RACI GENERADA',
            ctaTitle: '¿Todo listo para empezar?',
            ctaDescription: 'Crea ahora tu primer proceso desde cero o vuelve atrás para activar un modelo preconfigurado.',
            ctaAction: 'Empieza ahora: crea tu primer proceso',
            backToTemplates: 'O vuelve a la selección de modelos predefinidos'
        },
        CN: {
            documentTitle: '创建你的工作环境 - DC WEB Platform',
            pageTitle: '创建你的工作环境',
            pageSubtitle: '了解如何将企业流程转化为基于角色、操作和职责的工作流。',
            processTag: '结构与控制',
            processTitle: '1. 创建流程',
            processDescription: '使用组织内现有的名称定义流程，并设置允许的操作，例如查看、添加、修改、删除或打印。流程用于关联要填写的表单和工作流规则。同一领域有多个流程时，可以将它们归入同一菜单项，让操作菜单保持整洁。',
            processFeatureOneTitle: '多层级结构：',
            processFeatureOne: '将相关流程归入主菜单项，保持菜单整洁，让每个团队只能访问所需内容。',
            processFeatureTwoTitle: '操作权限控制：',
            processFeatureTwo: '决定流程中允许的操作（查看、修改、打印等），避免意外更改，并清晰管理整个工作流。',
            formTag: '数据与自定义字段',
            formTitle: '2. 设计动态表单',
            formDescription: '将表单划分为自定义区域，并添加文本、选项列表、日期或复选框等字段，然后将其直接关联到刚创建的流程。只收集所需信息，避免文档分散或数据缺失。',
            formFeatureOneTitle: '自主管理：',
            formFeatureOne: '只需几次点击即可更新和自定义表单，无需等待技术支持。',
            formFeatureTwoTitle: '按区域组织数据：',
            formFeatureTwo: '将信息整理为清晰的区块，让填写更快捷并减少错误。',
            formFeatureThreeTitle: '灵活控制可见性：',
            formFeatureThree: '根据角色决定显示或隐藏哪些字段，让每位协作者只查看其所需信息。',
            formFeatureFourTitle: '直接集成工作流：',
            formFeatureFour: '将表单直接关联到流程，使配置的字段立即可用于工作流规则。',
            workflowTag: '工作流与职责',
            workflowTitle: '3. 配置工作流',
            workflowDescription: '定义各个步骤及其流转方式，分配负责人，设置每个阶段的权限，并将工作流关联到流程。职责矩阵（RACI）会自动生成。',
            workflowFeatureOneTitle: '直观配置：',
            workflowFeatureOne: '设计完整的业务流程，并在工作区直接配置和连接每个阶段。',
            workflowFeatureTwoTitle: '明确角色与职责：',
            workflowFeatureTwo: '随时查看每个阶段的执行者、审批者和知会对象，职责矩阵会自动保持最新。',
            workflowFeatureThreeTitle: '执行时长控制：',
            workflowFeatureThree: '按需设置每个阶段的最短和最长时长，以监控服务级别（SLA）并避免延误。',
            workflowFeatureFourTitle: '可用于审计的文档：',
            workflowFeatureFour: '一键下载完整工作流结构的 Excel 或 PDF 文件，用于审计、内部检查或团队共享。',
            raciMatrix: '已生成 RACI 矩阵',
            ctaTitle: '准备好开始了吗？',
            ctaDescription: '立即从零创建你的首个流程，或返回启用预配置模板。',
            ctaAction: '立即开始：创建首个流程',
            backToTemplates: '或返回预配置模板选择页面'
        }
    };

    document.addEventListener('DOMContentLoaded', function () {
        var language = document.getElementById('LanguageContext').value || 'IT';
        var labels = translations[language] || translations.IT;
        var locale = { IT: 'it', GB: 'en', ES: 'es', CN: 'zh-CN' }[language] || 'it';

        document.documentElement.lang = locale;
        document.title = labels.documentTitle;
        document.querySelectorAll('[data-copy]').forEach(function (element) {
            var key = element.getAttribute('data-copy');
            element.textContent = labels[key];
        });

        var rows = document.querySelectorAll('.step-row');
        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });

            rows.forEach(function (row) {
                observer.observe(row);
            });
        } else {
            rows.forEach(function (row) {
                row.classList.add('visible');
            });
        }
    });
}());
