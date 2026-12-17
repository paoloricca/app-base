(function ($) {
    /* Questo controllo utente consente di cercare e selezionare un processo di sistema */
    $.fn.processi = function (options) {
        var options = $.extend({
            IDProcesso: null,
            IDProcessoParent: null,
            Descrizione: null,
            onselect: null,
            onworkflow: null,
            dataUrl: null,
            selectionEnabled: true,
            contextMenu: null,
        }, options);

        var plugin = $(this);
        $.fn.processi.draw = function () {

            var options = JSON.parse(plugin.attr('data-options'));

        };
        $.fn.processi.load = function (IDProcesso, target, onLoadComplete) {
            var control = target ? $(target) : plugin;
            var options = JSON.parse(control.attr('data-options'));
            if (!control.find('.processi-list').length) {
                control.data('processi-pending-load', {
                    IDProcesso: IDProcesso,
                    onLoadComplete: onLoadComplete
                });
                return;
            }

            var url = options.dataUrl
                ? options.dataUrl + (IDProcesso == null ? '' : '/' + IDProcesso)
                : "/processi/" + IDProcesso;

            $.ajax({
                url: url,
                type: "GET",
                data: {},
            }).done(function (response) {
                if (response.status == "ERR") {
                    ShowError(response.error.message, response.error.sender);
                    if (IDProcesso == null && typeof onLoadComplete === 'function') {
                        onLoadComplete(response.data || []);
                    }
                } else if (response.status == "OK") {
                    $.get("/controls/ui/control.ui.processo.ejs?" + Date.now()).done(function (templateString) {
                        $.each(response.data, function (key, processo) {
                            var partialToRender = ejs.render(templateString, {
                                processo,
                                contextMenu: options.contextMenu
                            });

                            if (Number.isInteger(IDProcesso)) {
                                control.find('.processo-' + IDProcesso + '-container').append(partialToRender);
                                var mleft = control.find('.processo-' + IDProcesso + '-container').css('text-indent');
                                mleft = Number.parseFloat(mleft) + 7;
                                control.find('.processo-' + processo.IDProc + '-container').css('text-indent', mleft);
                            } else {
                                control.find('.processi-list').append(partialToRender);
                            }

                            control.find('.btn-processo-' + processo.IDProc).click(function (e) {
                                var processOptions = JSON.parse(control.attr('data-options'));

                                if (processOptions.contextMenu &&
                                    ($(e.target).closest('.processo-context-dropdown, .processi-quick-new').length ||
                                    $(e.target).closest('.processi-context-menu').length)) {
                                    return;
                                }

                                if (processOptions.selectionEnabled !== false) {
                                    processOptions.IDProcesso = processo.IDProc;
                                    processOptions.Descrizione = processo.Description;
                                    processOptions.IDModello = processo.IDModello;
                                    processOptions.IDVersione = processo.IDVersione;
                                    processOptions.ModelDescription = processo.ModelDescription;
                                    processOptions.ModelVersionNumber = processo.ModelVersionNumber;
                                    control.attr('data-options', JSON.stringify(processOptions));
                                    $(this).trigger('onselect');

                                    if (processo.HasWorkflow == 1) {
                                        $(this).trigger('onworkflow');
                                    }
                                }

                                var $rowContainer = $(this).closest('.processo-' + processo.IDProc + '-container');
                                var $indicator = $(this).find('.processi-expand-indicator');
                                if ($rowContainer.find('div[class*=-container]').length > 0) {
                                    $rowContainer.find('div[class*=-container]').remove();
                                    $indicator.text('▸');
                                } else {
                                    $indicator.text('▾');
                                    control.processi.load(processo.IDProc, control);
                                }
                            });
                        });
                        /* notifica il completamento del caricamento radice (es. stato vuoto) */
                        if (IDProcesso == null && typeof onLoadComplete === 'function') {
                            onLoadComplete(response.data || []);
                        }
                    }).fail(function (xhr, status, errorThrown) {
                        ShowError(errorThrown || status, 'processi.row-template');
                        if (IDProcesso == null && typeof onLoadComplete === 'function') {
                            onLoadComplete(response.data || []);
                        }
                    });
                }
            }).fail(function (xhr, status, errorThrown) {
                ShowError(errorThrown || status, 'processi.load');
                if (IDProcesso == null && typeof onLoadComplete === 'function') {
                    onLoadComplete([]);
                }
            });
        }

        return this.each(function () {

            /* store first plugin attribute options */
            plugin.attr('data-options', JSON.stringify(options));

            /* initialize plugin instance */
            plugin.html($.fn.processi.draw());

            /* load plugin template */
            $.get("/controls/ui/control.ui.processi.html", function (response) {
                /* render plugin template */
                renderTemplate(response);
            }).fail(function (xhr, status, errorThrown) {
                ShowError(errorThrown || status, "processi.template");
            });
            function renderTemplate(response) {
                /* fill plugin template */
                plugin.html($(response).html());

                /* get plugin attribute options */
                var options = JSON.parse(plugin.attr('data-options'));

                plugin.processi.draw();
                var pendingLoad = plugin.data('processi-pending-load');
                if (pendingLoad) {
                    plugin.removeData('processi-pending-load');
                    plugin.processi.load(
                        pendingLoad.IDProcesso,
                        plugin,
                        pendingLoad.onLoadComplete
                    );
                }

                /* raise plugin event */
                //plugin.find('a.btn-select').click(function (e) {
                //    /* get plugin attribute option */
                //    var options = JSON.parse(plugin.attr('data-options'));

                //    /* set pluging attribute */
                //    //options.pageIndex += 1;
                //    /* re-store plugin attribute option */
                //    plugin.attr('data-options', JSON.stringify(options));

                //    //plugin.find('input.pageIndex').val(options.pageIndex);

                //    /* raise event */
                //    $(this).trigger("onselect");
                //});
            };
            return plugin;
        });
    };
}(jQuery));