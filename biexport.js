(function () {
    const tmpl = document.createElement("template");
    tmpl.innerHTML = `
      <style>
      </style>
      <div id="export_div" name="export_div" class="openbihideonprint">
         <slot name="export_button"></slot>
         <form id="form" method="post" accept-charset="utf-8" action="">
            <input id="export_settings_json" name="bie_openbi_export_settings_json" type="hidden">
        </form>
      </div>
    `;

    // the release build (SACWidgetIntegrityTask) sets the real version, the version in the widget JSON stays at 2024
    const WIDGET_VERSION = "git";

    class BiExport extends HTMLElement {

        constructor() {
            super();

            this._shadowRoot = this.attachShadow({ mode: "open" });
            this._shadowRoot.appendChild(tmpl.content.cloneNode(true));

            this._id = createGuid();

            this._shadowRoot.querySelector("#export_div").id = this._id + "_export_div";
            this._shadowRoot.querySelector("#form").id = this._id + "_form";

            this.settings = this._shadowRoot.querySelector("#export_settings_json");
            this.settings.id = this._id + "_export_settings_json";

            this._serviceMessage = "";

            this._cPPT_text = "PowerPoint";
            this._cDOC_text = "Word";
            this._cPDF_text = "PDF";
            this._cXLS_text = "Excel";
            this._cCSV_text = "CSV";
            this._cPNG_text = "Image";
            this._cPPT_icon = "sap-icon://ppt-attachment";
            this._cDOC_icon = "sap-icon://doc-attachment";
            this._cPDF_icon = "sap-icon://pdf-attachment";
            this._cXLS_icon = "sap-icon://excel-attachment";
            this._cCSV_icon = "sap-icon://attachment-text-file";
            this._cPNG_icon = "sap-icon://picture";
            this._cExport_text = "Export";
            this._cExport_icon = "sap-icon://download";

            this._showIcons = true;
            this._showTexts = false;
            this._showViewSelector = false;
            this._showComponentSelector = false;
            this._enableCSV = false;
            this._enablePPT = true;
            this._enableXLS = true;
            this._enablePDF = true;
            this._enableDOC = true;
            this._enablePNG = false;

            this._export_settings = {};
            this._export_settings.dashboard = "";
            this._export_settings.scroll_height = 0;
            this._export_settings.scroll_width = 0;
            this._export_settings.pageid = "";
            this._export_settings.requestid = "";
            this._export_settings.mastersys = "";
            this._export_settings.client_type = "";
            this._export_settings.client_version = WIDGET_VERSION;
            this._export_settings.title = "";
            this._export_settings.appid = "";
            this._export_settings.cookie = "";
            this._export_settings.user = "";
            this._export_settings.lng = "";
            this._export_settings.version = "";
            this._export_settings.URL = "";

            this._export_settings.pdf_orient = "";
            this._export_settings.pdf_header = '<table width=1000px style="font-family:Arial;"><tr><td width=850px>SAC Export</td><td width=150px><img src="" width=150px></table>';
            this._export_settings.pdf_footer = '<table width=1000px style="font-family:Arial;"><tr><td>%PAGE% of %PAGES%</td></tr></table>';
            this._export_settings.pdf_size = "";
            this._export_settings.pdf_width = "";
            this._export_settings.pdf_height = "";
            this._export_settings.pdf_border_top = 0;
            this._export_settings.pdf_border_bottom = 0;
            this._export_settings.pdf_border_left = 0;
            this._export_settings.pdf_border_right = 0;
            this._export_settings.pdf_exclude = "";
            this._export_settings.pdf_html_template = "";
            this._export_settings.pdf_template = "";
            this._export_settings.pdf_bookmark_template = "";
            this._export_settings.pdf_include_plain = "";
            this._export_settings.pdf_page_sections = "";
            this._export_settings.pdf_template_def = {};
            this._export_settings.header_footer_width = 0;
            this._export_settings.header_footer_css = true;

            this._export_settings.ppt_exclude = "";
            this._export_settings.ppt_template = "";
            this._export_settings.ppt_seperate = "";
            this._export_settings.ppt_template_def = {};

            this._export_settings.doc_exclude = "";
            this._export_settings.doc_template = "";
            this._export_settings.doc_template_def = {};

            this._export_settings.xls_exclude = "";
            this._export_settings.xls_template = "";
            this._export_settings.xls_template_def = {};

            this._export_settings.png_exclude = "";

            this._export_settings.csv_exclude = "";

            this._export_settings.tables_exclude = "";

            this._export_settings.filename = "";
            this._export_settings.publish_mode = "";
            this._export_settings.publish_sync = false;
            this._export_settings.parse_css = false;
            this._export_settings.mail_to = "";
            this._export_settings.mail_subject = "";
            this._export_settings.mail_body = "";
            this._export_settings.mail_from = "";
            this._export_settings.print_template = "";
            this._export_settings.array_var = "";
            this._export_settings.array_param = "";
            this._export_settings.array_text = "";
            this._export_settings.fixed_width = "0";
            this._export_settings.fixed_height = "0";
            this._export_settings.sessionid = "";
            this._export_settings.scheduling = "";
            this._export_settings.incl_metadata = "";
            this._export_settings.width_from_children = "";
            this._export_settings.parse_all_styles = "";
            this._export_settings.parse_3rdparty = "";
            this._export_settings.messages = "";
            this._export_settings.oauth = null;
            this._export_settings.server_urls = "";
            this._export_settings.license = "";
            this._export_settings.server_waittime = 0;
            this._export_settings.server_quality = 0;
            this._export_settings.server_processes = 0;
            this._export_settings.application_array = "";

            this._export_settings.bianalytics = false;
            this._export_settings.tables_cell_limit = "";
            this._export_settings.parseCssClassFilter = "";

            this._updateSettings();

            this._renderExportButton();
        }

        onCustomWidgetBeforeUpdate(changedProperties) {
            if ("designMode" in changedProperties) {
                this._designMode = changedProperties["designMode"];
            }
        }

        onCustomWidgetAfterUpdate(changedProperties) {
            this._pptMenuItem.setVisible(this.enablePpt);
            this._pptMenuItem.setText(this.showTexts ? this._cPPT_text : null);
            this._pptMenuItem.setIcon(this.showIcons ? this._cPPT_icon : null);

            this._docMenuItem.setVisible(this.enableDoc);
            this._docMenuItem.setText(this.showTexts ? this._cDOC_text : null);
            this._docMenuItem.setIcon(this.showIcons ? this._cDOC_icon : null);

            this._xlsMenuItem.setVisible(this.enableXls);
            this._xlsMenuItem.setText(this.showTexts ? this._cXLS_text : null);
            this._xlsMenuItem.setIcon(this.showIcons ? this._cXLS_icon : null);

            this._csvMenuItem.setVisible(this.enableCsv);
            this._csvMenuItem.setText(this.showTexts ? this._cCSV_text : null);
            this._csvMenuItem.setIcon(this.showIcons ? this._cCSV_icon : null);

            this._pngMenuItem.setVisible(this.enablePng);
            this._pngMenuItem.setText(this.showTexts ? this._cPNG_text : null);
            this._pngMenuItem.setIcon(this.showIcons ? this._cPNG_icon : null);

            this._pdfMenuItem.setVisible(this.enablePdf);
            this._pdfMenuItem.setText(this.showTexts ? this._cPDF_text : null);
            this._pdfMenuItem.setIcon(this.showIcons ? this._cPDF_icon : null);

            this._exportButton.setVisible(this.showTexts || this.showIcons);
            this._exportButton.setText(this.showTexts ? this._cExport_text : null);
            this._exportButton.setIcon(this.showIcons ? this._cExport_icon : null);
            if (this._designMode) {
                this._exportButton.setEnabled(false);
            }
        }

        _renderExportButton() {
            const menu = new sap.m.Menu({
                title: this._cExport_text,
                itemSelected: async oEvent => {
                    const oItem = oEvent.getParameter("item");
                    if (!this.showComponentSelector && !this.showViewSelector) {
                        this.doExport(oItem.getKey());
                    } else {
                        const metadata = await getMetadata({});

                        const ltab = new sap.m.IconTabBar({
                            expandable: false
                        });

                        let lcomponent_box;
                        if (this.showComponentSelector && oItem.getKey() != "CSV") {
                            lcomponent_box = new sap.ui.layout.form.SimpleForm({
                                layout: sap.ui.layout.form.SimpleFormLayout.ResponsiveGridLayout,
                                columnsM: 2,
                                columnsL: 4
                            });

                            const components = metadata.components;
                            if (this["_initialVisibleComponents" + oItem.getKey()] == null) {
                                this["_initialVisibleComponents" + oItem.getKey()] = this[oItem.getKey().toLowerCase() + "SelectedWidgets"] ? JSON.parse(this[oItem.getKey().toLowerCase() + "SelectedWidgets"]) : [];
                            }

                            if (this["_initialVisibleComponents" + oItem.getKey()].length == 0) {
                                const linitial = [];
                                for (const componentId in components) {
                                    const component = components[componentId];
                                    linitial.push({
                                        component: component.name,
                                        isExcluded: false
                                    });
                                }
                                this[oItem.getKey().toLowerCase() + "SelectedWidgets"] = JSON.stringify(linitial);
                            }
                            for (const componentId in components) {
                                const component = components[componentId];

                                if (component.type == "sdk_com_biexcellence_openbi_sap_sac_export__0") {
                                    continue;
                                }

                                if (this["_initialVisibleComponents" + oItem.getKey()].length == 0 || this["_initialVisibleComponents" + oItem.getKey()].some(v => v.component == component.name && !v.isExcluded)) {
                                    const ltext = component.name.replaceAll("_", " ");

                                    lcomponent_box.addContent(new sap.m.CheckBox({
                                        id: component.name,
                                        text: ltext,
                                        selected: true,
                                        select: oEvent => {
                                            let visibleComponents = [];
                                            let objIndex = -1;

                                            if (this[oItem.getKey().toLowerCase() + "SelectedWidgets"] != "") {
                                                visibleComponents = JSON.parse(this[oItem.getKey().toLowerCase() + "SelectedWidgets"]);
                                                objIndex = visibleComponents.findIndex(v => v.component == oEvent.getParameter("id"));
                                            }
                                            if (objIndex > -1) {
                                                visibleComponents[objIndex].isExcluded = !oEvent.getParameter("selected");
                                            } else {
                                                visibleComponents.push({
                                                    component: oEvent.getParameter("id"),
                                                    isExcluded: !oEvent.getParameter("selected")
                                                });
                                            }
                                            this[oItem.getKey().toLowerCase() + "SelectedWidgets"] = JSON.stringify(visibleComponents);
                                        }
                                    }));
                                }
                            }

                            ltab.addItem(new sap.m.IconTabFilter({
                                key: "components",
                                text: "Select Components",
                                icon: "",
                                content: [
                                    lcomponent_box
                                ]
                            }));
                        }

                        let lview_box;
                        if (this.showViewSelector) {
                            lview_box = new sap.ui.layout.form.SimpleForm({
                                layout: sap.ui.layout.form.SimpleFormLayout.ResponsiveGridLayout,
                                columnsM: 1,
                                columnsL: 1
                            });
                            lview_box.addContent(new sap.m.Toolbar({
                                ariaLabelledBy: "Title1",
                                content: [
                                    new sap.m.Title({ id: "Title1", text: "Application Parameters" }),
                                    new sap.m.ToolbarSpacer(),
                                    new sap.m.Button({ icon: "sap-icon://download" }),
                                    new sap.m.Button({ icon: "sap-icon://upload" })
                                ]
                            }));

                            const vars = metadata.vars;
                            for (const varId in vars) {
                                const varObj = vars[varId];
                                if (varObj.isExposed) {
                                    lview_box.addContent(new sap.m.Label({
                                        text: varObj.description || varObj.name
                                    }));
                                    lview_box.addContent(new sap.m.Input({
                                        id: varObj.name + "_value",
                                        change: oEvent => {
                                            this._export_settings.application_array = [];
                                            this._export_settings.application_array.push({ "application": getAppId() });

                                            if (!this._export_settings.array_var) {
                                                this._export_settings.array_var = [];
                                            }
                                            let objIndex = this._export_settings.array_var.findIndex(v => v.parameter == oEvent.getParameter("id").replace("_value", ""));
                                            if (objIndex > -1) {
                                                this._export_settings.array_var[objIndex].values = oEvent.getParameter("value");
                                            } else {
                                                this._export_settings.array_var.push({ "parameter": oEvent.getParameter("id").replace("_value", ""), "values": oEvent.getParameter("value"), "iterative": false });
                                            }

                                        }
                                        // "valueHelpRequest": this.onHandleVariableSuggest,
                                        // "showValueHelp": true
                                    }));
                                    lview_box.addContent(new sap.m.CheckBox({
                                        id: varObj.name + "_iterative",
                                        text: "Iterative",
                                        select: oEvent => {
                                            this._export_settings.application_array = [];
                                            this._export_settings.application_array.push({ "application": getAppId() });

                                            if (!this._export_settings.array_var) {
                                                this._export_settings.array_var = [];
                                            }
                                            let objIndex = this._export_settings.array_var.findIndex(v => v.parameter == oEvent.getParameter("id").replace("_iterative", ""));
                                            if (objIndex > -1) {
                                                this._export_settings.array_var[objIndex].iterative = oEvent.getParameter("selected");
                                            } else {
                                                this._export_settings.array_var.push({ "parameter": oEvent.getParameter("id").replace("_iterative", ""), "values": "", "iterative": oEvent.getParameter("selected") });
                                            }

                                        }
                                    }));
                                }
                            }

                            lview_box.addContent(new sap.m.Toolbar({
                                ariaLabelledBy: "Title2",
                                content: [
                                    new sap.m.Title({ id: "Title2", text: "Document Delivery" }),
                                    new sap.m.ToolbarSpacer()
                                ]
                            }));

                            lview_box.addContent(new sap.m.Text({
                                text: "The generation of Briefing Books with multiple views might take a while. Activate mail delivery to receive the document via mail"
                            }));
                            lview_box.addContent(new sap.m.CheckBox({
                                text: "Activate Mail Delivery",
                                select: oEvent => {
                                    if (this._mail_to != null) {
                                        this._mail_to.setEnabled(oEvent.getParameter("selected"));
                                    }
                                    if (oEvent.getParameter("selected")) {
                                        this._export_settings.mail_to = getCurrentUserEmail();
                                    } else {
                                        this._export_settings.mail_to = "";
                                    }
                                }
                            }));
                            lview_box.addContent(new sap.m.Label({
                                text: "Recipient"
                            }));
                            this._mail_to = new sap.m.Input({
                                id: "mail_to",
                                enabled: false,
                                change: oEvent => {
                                    this._export_settings.mail_to = oEvent.getParameter("value");
                                }
                            });
                            this._mail_to.setValue(getCurrentUserEmail());
                            lview_box.addContent(this._mail_to);

                            ltab.addItem(new sap.m.IconTabFilter({
                                key: "contents",
                                text: "Define Briefing Book Views",
                                icon: "",
                                content: [
                                    lview_box
                                ]
                            }));
                        }

                        const dialog = new sap.m.Dialog({
                            title: "Configure Export",
                            contentWidth: "500px",
                            contentHeight: "400px",
                            draggable: true,
                            resizable: true,
                            content: [
                                ltab
                            ],
                            beginButton: new sap.m.Button({
                                text: "Submit",
                                press: () => {
                                    this._updateSettings();
                                    this.doExport(oItem.getKey());
                                    dialog.close();
                                }
                            }),
                            endButton: new sap.m.Button({
                                text: "Cancel",
                                press: () => {
                                    dialog.close();
                                }
                            }),
                            afterClose: () => {
                                if (lcomponent_box != null) { lcomponent_box.destroy(); }
                                if (lview_box != null) { lview_box.destroy(); }
                                ltab.destroy();
                                dialog.destroy();
                            }
                        });

                        dialog.open();
                    }
                }
            });

            this._pptMenuItem = new sap.m.MenuItem({ key: "PPT" });
            menu.addItem(this._pptMenuItem);

            this._docMenuItem = new sap.m.MenuItem({ key: "DOC" });
            menu.addItem(this._docMenuItem);

            this._xlsMenuItem = new sap.m.MenuItem({ key: "XLS" });
            menu.addItem(this._xlsMenuItem);

            this._csvMenuItem = new sap.m.MenuItem({ key: "CSV" });
            menu.addItem(this._csvMenuItem);

            this._pngMenuItem = new sap.m.MenuItem({ key: "PNG" });
            menu.addItem(this._pngMenuItem);

            this._pdfMenuItem = new sap.m.MenuItem({ key: "PDF" });
            menu.addItem(this._pdfMenuItem);

            const buttonSlot = document.createElement("div");
            buttonSlot.slot = "export_button";
            this.appendChild(buttonSlot);

            this._exportButton = new sap.m.MenuButton({ menu: menu, visible: false });
            this._exportButton.placeAt(buttonSlot);
        }

        // DISPLAY

        getButtonIconVisible() {
            return this.showIcons;
        }
        setButtonIconVisible(value) {
            this._setValue("showIcons", value);
        }

        get showIcons() {
            return this._showIcons;
        }
        set showIcons(value) {
            this._showIcons = value;
        }

        getButtonTextVisible() {
            return this.showTexts;
        }
        setButtonTextVisible(value) {
            this._setValue("showTexts", value);
        }

        get showTexts() {
            return this._showTexts;
        }
        set showTexts(value) {
            this._showTexts = value;
        }

        getViewSelectorVisible() {
            return this.showViewSelector;
        }
        setViewSelectorVisible(value) {
            this._setValue("showViewSelector", value);
        }

        get showViewSelector() {
            return this._showViewSelector;
        }
        set showViewSelector(value) {
            this._showViewSelector = value;
        }

        getWidgetSelectorVisible() {
            return this.showComponentSelector;
        }
        setWidgetSelectorVisible(value) {
            this._setValue("showComponentSelector", value);
        }

        get showComponentSelector() {
            return this._showComponentSelector;
        }
        set showComponentSelector(value) {
            this._showComponentSelector = value;
        }

        getPngButtonVisible() {
            return this.enablePng;
        }
        setPngButtonVisible(value) {
            this._setValue("enablePng", value);
        }

        get enablePng() {
            return this._enablePNG;
        }
        set enablePng(value) {
            this._enablePNG = value;
        }

        getPdfButtonVisible() {
            return this.enablePdf;
        }
        setPdfButtonVisible(value) {
            this._setValue("enablePdf", value);
        }

        get enablePdf() {
            return this._enablePDF;
        }
        set enablePdf(value) {
            this._enablePDF = value;
        }

        getPptButtonVisible() {
            return this.enablePpt;
        }
        setPptButtonVisible(value) {
            this._setValue("enablePpt", value);
        }

        get enablePpt() {
            return this._enablePPT;
        }
        set enablePpt(value) {
            this._enablePPT = value;
        }

        getDocButtonVisible() {
            return this.enableDoc;
        }
        setDocButtonVisible(value) {
            this._setValue("enableDoc", value);
        }

        get enableDoc() {
            return this._enableDOC;
        }
        set enableDoc(value) {
            this._enableDOC = value;
        }

        getXlsButtonVisible() {
            return this.enableXls;
        }
        setXlsButtonVisible(value) {
            this._setValue("enableXls", value);
        }

        get enableXls() {
            return this._enableXLS;
        }
        set enableXls(value) {
            this._enableXLS = value;
        }

        getCsvButtonVisible() {
            return this.enableCsv;
        }
        setCsvButtonVisible(value) {
            this._setValue("enableCsv", value);
        }

        get enableCsv() {
            return this._enableCSV;
        }
        set enableCsv(value) {
            this._enableCSV = value;
        }


        // SETTINGS

        getServerUrl() {
            return this.serverURL;
        }
        setServerUrl(value) {
            this._setValue("serverURL", value);
        }

        get serverURL() {
            return this._export_settings.server_urls;
        }
        set serverURL(value) {
            this._export_settings.server_urls = value;
            this._updateSettings();
        }

        getLicenseKey() {
            return this.licenseKey;
        }
        setLicenseKey(value) {
            this._setValue("licenseKey", value);
        }

        get licenseKey() {
            return this._export_settings.license;
        }
        set licenseKey(value) {
            this._export_settings.license = value;
            this._updateSettings();
        }

        getFilename() {
            return this.filename;
        }
        setFilename(value) {
            this._setValue("filename", value);
        }

        get filename() {
            return this._export_settings.filename;
        }
        set filename(value) {
            this._export_settings.filename = value;
            this._updateSettings();
        }

        getExportLanguage() {
            return this.exportLanguage;
        }
        setExportLanguage(value) {
            this._setValue("exportLanguage", value);
        }

        get exportLanguage() {
            return this._export_settings.lng;
        }
        set exportLanguage(value) {
            this._export_settings.lng = value;
            this._updateSettings();
        }

        getStaticWidth() {
            return this.screenWidth;
        }
        setStaticWidth(value) {
            this._setValue("screenWidth", value);
        }

        get screenWidth() {
            return this._export_settings.fixed_width;
        }
        set screenWidth(value) {
            this._export_settings.fixed_width = value;
            this._updateSettings();
        }

        getStaticHeight() {
            return this.screenHeight;
        }
        setStaticHeight(value) {
            this._setValue("screenHeight", value);
        }

        get screenHeight() {
            return this._export_settings.fixed_height;
        }
        set screenHeight(value) {
            this._export_settings.fixed_height = value;
            this._updateSettings();
        }

        getParseCss() {
            return this.parseCss;
        }
        setParseCss(value) {
            this._setValue("parseCss", value);
        }

        get parseCss() {
            return this._export_settings.parse_css;
        }
        set parseCss(value) {
            this._export_settings.parse_css = value;
            this._updateSettings();
        }

        getBiAnalyticsDocument() {
            return this.biAnalyticsDocument;
        }
        setBiAnalyticsDocument(value) {
            this._setValue("biAnalyticsDocument", value);
        }

        get biAnalyticsDocument() {
            return this._export_settings.bianalytics;
        }
        set biAnalyticsDocument(value) {
            this._export_settings.bianalytics = value;
            this._updateSettings();
        }

        get tablesCellLimit() {
            return this._export_settings.tables_cell_limit;
        }
        set tablesCellLimit(value) {
            this._export_settings.tables_cell_limit = value;
            this._updateSettings();
        }

        getPptSeparateSlides() {
            return this.pptSeparate;
        }
        setPptSeparateSlides(value) {
            this._setValue("pptSeparate", value);
        }

        get pptSeparate() {
            return this._export_settings.ppt_seperate == "X";
        }
        set pptSeparate(value) {
            this._export_settings.ppt_seperate = value ? "X" : "";
            this._updateSettings();
        }

        getPdfTemplate() {
            return this.pdfTemplate;
        }
        setPdfTemplate(value) {
            this._setValue("pdfTemplate", value);
        }

        get pdfTemplate() {
            return this._export_settings.pdf_template;
        }
        set pdfTemplate(value) {
            this._export_settings.pdf_template = value;
            this._updateSettings();
        }

        getPptTemplate() {
            return this.pptTemplate;
        }
        setPptTemplate(value) {
            this._setValue("pptTemplate", value);
        }

        get pptTemplate() {
            return this._export_settings.ppt_template;
        }
        set pptTemplate(value) {
            this._export_settings.ppt_template = value;
            this._updateSettings();
        }

        getDocTemplate() {
            return this.docTemplate;
        }
        setDocTemplate(value) {
            this._setValue("docTemplate", value);
        }

        get docTemplate() {
            return this._export_settings.doc_template;
        }
        set docTemplate(value) {
            this._export_settings.doc_template = value;
            this._updateSettings();
        }

        getXlsTemplate() {
            return this.xlsTemplate;
        }
        setXlsTemplate(value) {
            this._setValue("xlsTemplate", value);
        }

        get xlsTemplate() {
            return this._export_settings.xls_template;
        }
        set xlsTemplate(value) {
            this._export_settings.xls_template = value;
            this._updateSettings();
        }

        get pdfHeader() {
            return this._export_settings.pdf_header;
        }
        set pdfHeader(value) {
            this._export_settings.pdf_header = value;
            this._updateSettings();
        }

        get pdfFooter() {
            return this._export_settings.pdf_footer;
        }
        set pdfFooter(value) {
            this._export_settings.pdf_footer = value;
            this._updateSettings();
        }

        get pdfOrient() {
            return this._export_settings.pdf_orient;
        }
        set pdfOrient(value) {
            this._export_settings.pdf_orient = value;
            this._updateSettings();
        }

        get pdfSelectedWidgets() {
            return this._export_settings.pdf_exclude;
        }
        set pdfSelectedWidgets(value) {
            this._export_settings.pdf_exclude = value;
            this._updateSettings();
        }

        get pptSelectedWidgets() {
            return this._export_settings.ppt_exclude;
        }
        set pptSelectedWidgets(value) {
            this._export_settings.ppt_exclude = value;
            this._updateSettings();
        }

        get docSelectedWidgets() {
            return this._export_settings.doc_exclude;
        }
        set docSelectedWidgets(value) {
            this._export_settings.doc_exclude = value;
            this._updateSettings();
        }

        get xlsSelectedWidgets() {
            return this._export_settings.xls_exclude;
        }
        set xlsSelectedWidgets(value) {
            this._export_settings.xls_exclude = value;
            this._updateSettings();
        }

        get pngSelectedWidgets() {
            return this._export_settings.png_exclude;
        }
        set pngSelectedWidgets(value) {
            this._export_settings.png_exclude = value;
            this._updateSettings();
        }

        get csvSelectedWidgets() {
            return this._export_settings.csv_exclude;
        }
        set csvSelectedWidgets(value) {
            this._export_settings.csv_exclude = value;
            this._updateSettings();
        }

        get tablesSelectedWidgets() {
            return this._export_settings.tables_exclude;
        }
        set tablesSelectedWidgets(value) {
            this._export_settings.tables_exclude = value;
            this._updateSettings();
        }

        getPublishMode() {
            return this.publishMode;
        }
        setPublishMode(value) {
            this._setValue("publishMode", value);
        }

        get publishMode() {
            return this._export_settings.publish_mode;
        }
        set publishMode(value) {
            this._export_settings.publish_mode = value;
            this._updateSettings();
        }

        getPublishSync() {
            return this.publishSync;
        }
        setPublishSync(value) {
            this._setValue("publishSync", value);
        }

        get publishSync() {
            return this._export_settings.publish_sync;
        }
        set publishSync(value) {
            this._export_settings.publish_sync = value;
            this._updateSettings();
        }

        getMailFrom() {
            return this.mailFrom;
        }
        setMailFrom(value) {
            this._setValue("mailFrom", value);
        }

        get mailFrom() {
            return this._export_settings.mail_from;
        }
        set mailFrom(value) {
            this._export_settings.mail_from = value;
            this._updateSettings();
        }

        getMailTo() {
            return this.mailTo;
        }
        setMailTo(value) {
            this._setValue("mailTo", value);
        }

        getMailRecipients() {
            const mailTo = this.mailTo || "";
            if (mailTo.trim().startsWith("[")) {
                try {
                    return JSON.parse(mailTo)
                        .filter(r => r && typeof r.address === "string")
                        .map(r => ({ address: r.address, cc: r.mailcc || "", bcc: r.mailbcc || "" }));
                } catch (e) {
                    // not JSON: the server takes it as plain addresses as well
                }
            }
            return mailTo ? [{ address: mailTo, cc: "", bcc: "" }] : [];
        }
        setMailRecipients(recipients) {
            // the server reads this JSON form of the Mail To (see extractJSONRecipients); recipients without
            // a user, context or sender of their own end up in one mail
            const value = (recipients || [])
                .filter(r => r && (r.address || r.cc || r.bcc))
                .map(r => {
                    const recipient = { address: r.address || "" };
                    if (r.cc) recipient.mailcc = r.cc;
                    if (r.bcc) recipient.mailbcc = r.bcc;
                    return recipient;
                });
            this._setValue("mailTo", value.length ? JSON.stringify(value) : "");
        }

        get mailTo() {
            return this._export_settings.mail_to;
        }
        set mailTo(value) {
            this._export_settings.mail_to = value;
            this._updateSettings();
        }

        getMailSubject() {
            return this.mailSubject;
        }
        setMailSubject(value) {
            this._setValue("mailSubject", value);
        }

        get mailSubject() {
            return this._export_settings.mail_subject;
        }
        set mailSubject(value) {
            this._export_settings.mail_subject = value;
            this._updateSettings();
        }

        getMailBody() {
            return this.mailBody;
        }
        setMailBody(value) {
            this._setValue("mailBody", value);
        }

        get mailBody() {
            return this._export_settings.mail_body;
        }
        set mailBody(value) {
            this._export_settings.mail_body = value;
            this._updateSettings();
        }

        get oauth() {
            return this._export_settings.oauth;
        }
        set oauth(value) {
            this._export_settings.oauth = value;
            this._updateSettings();
        }

        // METHODS

        _updateSettings() {
            this.settings.value = JSON.stringify(this._export_settings);
        }

        _setValue(name, value) {
            this[name] = value;

            const properties = {};
            properties[name] = this[name];
            this.dispatchEvent(new CustomEvent("propertiesChanged", {
                detail: {
                    properties: properties
                }
            }));
            this.onCustomWidgetBeforeUpdate(properties);
            this.onCustomWidgetAfterUpdate(properties);
        }

        addCustomText(name, value) {
            if (!this._export_settings.array_text) {
                this._export_settings.array_text = [];
            }
            this._export_settings.array_text.push({ "name": name, "value": value });
            this._updateSettings();
        }

        clearCustomTexts() {
            this._export_settings.array_text = "";
            this._updateSettings();
        }

        addSelectedWidget(format, comp, isIncluded) {
            const current = this._export_settings[format.toLowerCase() + "_exclude"] ? JSON.parse(this._export_settings[format.toLowerCase() + "_exclude"]) : [];
            current.push({ component: comp, isExcluded: !isIncluded });

            this._export_settings[format.toLowerCase() + "_exclude"] = JSON.stringify(current);
            this._updateSettings();
        }
        clearSelectedWidgets(format) {
            this._export_settings[format.toLowerCase() + "_exclude"] = "";
            this._updateSettings();
        }

        getExportTemplate(format) {
            return this["get" + format[0].toUpperCase() + format.substring(1).toLowerCase() + "Template"]();
        }
        setExportTemplate(format, value) {
            this["set" + format[0].toUpperCase() + format.substring(1).toLowerCase() + "Template"](value);
        }

        addExportApplication(id) {
            if (!this._export_settings.application_array) {
                this._export_settings.application_array = [];
            }
            this._export_settings.application_array.push({ "application": id });
            this._updateSettings();
        }
        addExportStory(id) {
            if (!this._export_settings.application_array) {
                this._export_settings.application_array = [];
            }
            this._export_settings.application_array.push({ "document": id });
            this._updateSettings();
        }
        clearExportApplications() {
            this._export_settings.application_array = "";
            this._updateSettings();
        }

        addURLParameter(name, values, iterative, storyIds) {
            if (!this._export_settings.array_var) {
                this._export_settings.array_var = [];
            }
            this._export_settings.array_var.push({ "parameter": name, "values": values.join(";"), "iterative": iterative, "document": storyIds.join(";"), "applications": storyIds.join(";") });
            this._updateSettings();
        }
        addURLParameters(parameters, storyId, separateFileId, settings) {
            if (!this._export_settings.array_var) {
                this._export_settings.array_var = [];
            }
            if (separateFileId) {
                parameters.unshift({ name: "__SEPARATEFILES__", value: separateFileId });
            }
            this._export_settings.array_var.push({ "index": this._export_settings.array_var.length, "parameters": parameters, "document": storyId || "", "applications": storyId || "", "separateFiles": !!separateFileId, "settings": settings });
            this._updateSettings();
        }
        clearURLParameters() {
            this._export_settings.array_var = "";
            this._updateSettings();
        }

        async addView(overrideSettings) {
            const settings = JSON.parse(JSON.stringify(this._export_settings));

            if (overrideSettings) {
                overrideSettings.forEach(s => {
                    settings[s.name] = s.value;
                });
            }

            if (typeof biExportContents === "undefined") {
                globalThis.biExportContents = [];
            }

            const metadata = await getMetadata({
                tablesSelectedWidget: settings.tables_exclude ? JSON.parse(settings.tables_exclude) : [],
                //formatSelectedWidget: settings[format.toLowerCase() + "_exclude"] ? JSON.parse(settings[format.toLowerCase() + "_exclude"]) : [],
                tablesCellLimit: settings.tables_cell_limit || undefined
            });
            settings.metadata = JSON.stringify(metadata);
            settings.content = await getHtml(settings);

            globalThis.biExportContents.push(settings);
        }
        clearViews() {
            if (typeof biExportContents !== "undefined") {
                globalThis.biExportContents = undefined;
            }
        }

        addPdfSection(name, header, footer, content, orientation, iterative) {
            if (!this._export_settings.pdf_page_sections) {
                this._export_settings.pdf_page_sections = [];
            }
            this._export_settings.pdf_page_sections.push({ "name": name, "header": header, "footer": footer, "template": content, "optimizeheight": false, "iterative": iterative, "orientation": orientation });

            // workaround as page section does not support orientation currently
            this._export_settings.pdf_orient = orientation;
            this._updateSettings();
        }
        clearPdfSections() {
            this._export_settings.pdf_page_sections = "";
            this._updateSettings();
        }

        addBriefingBookDefinition(parameters, index, filename, template, customTexts, selectedWidgets, storyIds) {
            if (!this._export_settings.array_var) {
                this._export_settings.array_var = [];
            }

            const params = [];
            parameters.forEach(s => {
                params.push(JSON.parse(s));
            });

            const texts = [];
            customTexts.forEach(s => {
                texts.push(JSON.parse(s));
            });

            const selected = [];
            selectedWidgets.forEach(s => {
                selected.push({
                    component: s, isExclued: false
                });
            });

            this._export_settings.array_var.push({ "index": index, "filename": filename, "template": template, "texts": texts, "parameters": params, "selected": selected, "document": storyIds.join(";"), "applications": storyIds.join(";") });
            this._updateSettings();
        }
        clearBriefingBookDefinitions() {
            this._export_settings.array_var = "";
            this._updateSettings();
        }

        addExportTemplateSection(format, template, pageBreakAfter, placeholderRedefinitions, placeholderValues) {
            if (this._export_settings[format.toLowerCase() + "_template_def"].sections == null) {
                this._export_settings[format.toLowerCase() + "_template_def"].sections = [];
            }

            this._export_settings[format.toLowerCase() + "_template_def"].sections.push({
                "template": template, "containsPageBreak": pageBreakAfter, "placeholderRedefinitions": placeholderRedefinitions, "placeholderValues": placeholderValues, "content": "[]", "iterative": false
            });
            this._updateSettings();
        }
        clearExportTemplateSections(format) {
            this._export_settings[format.toLowerCase() + "_template_def"] = {};
            this._updateSettings();
        }

        getServiceMessage() {
            return this._serviceMessage;
        }

        doExport(format, overrideSettings) {
            const settings = JSON.parse(JSON.stringify(this._export_settings));

            this._doExport(format, settings, overrideSettings);
        }

        doExportViews(format, overrideSettings) {
            if (typeof biExportContents === "undefined") {
                return;
            }

            const settings = JSON.parse(JSON.stringify(this._export_settings));

            this._doExport(format, settings, overrideSettings, globalThis.biExportContents);
        }

        scheduleExport(format, schedule, user) {
            if (schedule.frequence == "ONCE") {
                schedule.frequence = " ";
            }

            const settings = JSON.parse(JSON.stringify(this._export_settings));
            let overrideSettings = [{ name: "scheduling", value: schedule }];
            if (user) {
                overrideSettings.push({ name: "user", value: user });
            }

            this._doExport(format, settings, overrideSettings);
        }

        async _doExport(format, settings, overrideSettings, contents) {
            if (this._designMode) {
                return false;
            }

            settings.format = format;
            settings.URL = location.protocol + "//" + location.host;
            settings.dashboard = location.href;
            settings.title = document.title;
            settings.cookie = document.cookie;
            settings.scroll_width = document.body.scrollWidth;
            settings.scroll_height = document.body.scrollHeight;
            try {
                settings.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            } catch (e) { /* ignore */ }

            // try detect runtime settings
            if (globalThis.sap && sap.fpa && sap.fpa.ui && sap.fpa.ui.infra) {
                if (sap.fpa.ui.infra.common) {
                    const context = sap.fpa.ui.infra.common.getContext();

                    settings.appid = getAppId(context);

                    if (context.getUserFormatting) {
                        const userFormatting = context.getUserFormatting();
                        settings.number_decimal_separator = userFormatting.decimalFormat.decimalSeparator.symbol;
                        settings.number_grouping_separator = userFormatting.decimalFormat.groupingSeparator.symbol;
                    }

                    if (context.getTenantUrl) {
                        settings.tenant_URL = context.getTenantUrl(false); // true for PUBLIC_FQDN
                    }

                    settings.sac_user = context.getUser().getUsername();

                    if (settings.lng == "") {
                        settings.lng = context.getLanguage();
                    }
                }
                if (sap.fpa.ui.infra.service && sap.fpa.ui.infra.service.AjaxHelper) {
                    settings.tenant_URL = sap.fpa.ui.infra.service.AjaxHelper.getTenantUrl(false); // true for PUBLIC_FQDN
                }
            } else if (isLWV()) { // lite viewer: core context from the webpack modules, FPA_SESSION as fallback
                settings.appid = getAppId();

                const context = getLWVCoreContext();
                const userParams = globalThis.FPA_SESSION && FPA_SESSION.userParams || {};

                let userFormatting;
                try {
                    userFormatting = context && (context.getUserFormatting || context.getUserFormattingWithoutDeepCopy).call(context);
                } catch (e) { /* ignore */ }
                if (!userFormatting && userParams.DECIMAL_FORMAT) {
                    try { userFormatting = JSON.parse(userParams.DECIMAL_FORMAT); } catch (e) { /* ignore */ }
                }
                if (userFormatting && userFormatting.decimalFormat) {
                    settings.number_decimal_separator = userFormatting.decimalFormat.decimalSeparator.symbol;
                    settings.number_grouping_separator = userFormatting.decimalFormat.groupingSeparator.symbol;
                }

                if (context && context.getTenantUrl) {
                    settings.tenant_URL = context.getTenantUrl(false); // true for PUBLIC_FQDN
                } else if (globalThis.orca && orca.tenant) {
                    settings.tenant_URL = location.origin + "/sap/fpa/ui/tenants/" + orca.tenant;
                }

                settings.sac_user = (context && context.getUser() && context.getUser().getUsername()) || userParams["X-ORCA-USERNAME"];

                if (settings.lng == "") {
                    settings.lng = (context && context.getLanguage && context.getLanguage()) || (globalThis.FPA_SESSION && FPA_SESSION.language) || userParams.LANGUAGE || "";
                }
            }

            if (settings.publish_mode === "" || settings.publish_mode === "ONLINE" || settings.publish_mode === "VIEWER" || settings.publish_mode === "PRINT") {
                settings.publish_sync = true;
            }

            if (overrideSettings) {
                overrideSettings.forEach(s => {
                    settings[s.name] = s.value;
                });
            }

            this.dispatchEvent(new CustomEvent("onStart", {
                detail: {
                    settings: settings
                }
            }));

            if (contents) { // contents
                settings.contents = contents;
            } else {
                const metadata = await getMetadata({
                    tablesSelectedWidget: settings.tables_exclude ? JSON.parse(settings.tables_exclude) : [],
                    formatSelectedWidget: settings[format.toLowerCase() + "_exclude"] ? JSON.parse(settings[format.toLowerCase() + "_exclude"]) : [],
                    tablesCellLimit: settings.tables_cell_limit || undefined
                });
                settings.metadata = JSON.stringify(metadata);

                if (settings.application_array) { // iterations

                } else { // online
                    await new Promise(resolve => setTimeout(resolve, 200));

                    // add settings to html so they can be serialized
                    // NOTE: this is not "promise" save!
                    this.settings.value = JSON.stringify(settings, (key, value) => key == "metadata" ? undefined : value);
                    try {
                        settings.content = await getHtml(settings);
                    } catch (e) {
                        console.error("[biExport] Error in getHtml:", e);
                        throw e;
                    } finally {
                        this._updateSettings(); // reset settings
                    }
                }
            }

            const form = document.createElement("form");

            const compressedSettings = await compressGzip(JSON.stringify(settings));
            const settingsEl = form.appendChild(document.createElement("input"));
            settingsEl.name = "bie_openbi_export_settings_json";
            settingsEl.type = "file";
            settingsEl.files = createFileList(compressedSettings, "export_settings.json.gz", "application/json");

            this.dispatchEvent(new CustomEvent("onSend", {
                detail: {
                    settings: settings
                }
            }));

            const url = settings.server_urls + "/sac/export.html";

            return this._submitExport(url, form, settings);
        }

        _submitExport(exportUrl, form, settings) {
            this._serviceMessage = "";

            if (exportUrl.indexOf(location.protocol) == 0 || exportUrl.indexOf("https:") == 0) { // same protocol => use fetch?
                return fetch(exportUrl, {
                    method: "POST",
                    mode: "cors",
                    credentials: "include",
                    body: new FormData(form),
                    headers: {
                        "X-Requested-With": "XMLHttpRequest"
                    }
                }).then(response => {
                    if (response.ok) {
                        const contentDisposition = response.headers.get("Content-Disposition");
                        if (contentDisposition) {
                            return response.blob().then(blob => {
                                this._receiveExport(settings, null, parseContentDispositionFilename(contentDisposition), blob);
                            });
                        }
                        return response.text().then(text => {
                            this._receiveExport(settings, null, text);
                        });
                    } else if (response.status == 401) {
                        return response.text().then(oauthUrl => {
                            const oauthWindow = window.open(oauthUrl, "_blank", "height=500,width=500");
                            if (!oauthWindow || oauthWindow.closed) {
                                throw new Error("OAuth popup bocked");
                            }
                            return new Promise(resolve => {
                                (function checkWindow() {
                                    if (!oauthWindow || oauthWindow.closed) {
                                        resolve();
                                    } else {
                                        setTimeout(checkWindow, 1000);
                                    }
                                })();
                            }).then(() => {
                                // try again after oauth
                                this._submitExport(exportUrl, form, settings);
                            });
                        });
                    } else {
                        throw new Error(response.status + ": " + response.statusText);
                    }
                }).catch(reason => {
                    this._receiveExport(settings, reason);
                });
            } else { // use form with blank target...
                form.action = exportUrl;
                form.target = "_blank";
                form.method = "POST";
                form.acceptCharset = "utf-8";
                form.enctype = "multipart/form-data";
                this._shadowRoot.appendChild(form);

                form.submit();

                form.remove();

                this._receiveExport(settings, null, "I:Export running in separate tab");
            }
        }

        _receiveExport(settings, error, filename, blob) {
            if (error) {
                this._serviceMessage = error;
                this.dispatchEvent(new CustomEvent("onError", {
                    detail: {
                        error: error,
                        settings: settings
                    }
                }));
                console.error("[biExport] Export failed:", error);
            } else if (filename) {
                if (filename.indexOf("E:") === 0) {
                    this._receiveExport(settings, new Error(filename)); // error...
                    return;
                }

                this._serviceMessage = "Export has been produced";

                if (blob) { // download blob
                    const downloadUrl = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.download = filename;
                    a.href = downloadUrl;
                    document.body.appendChild(a);
                    a.click();

                    setTimeout(() => {
                        document.body.removeChild(a);
                        URL.revokeObjectURL(downloadUrl);
                    });
                } else if (filename.indexOf("I:") === 0) {
                    this._serviceMessage = filename;
                    filename = null;
                } else { // download via filename and not scheduled
                    const downloadUrl = host + "/sac/download.html?FILE=" + encodeURIComponent(filename);
                    window.open(downloadUrl, "_blank");
                }

                this.dispatchEvent(new CustomEvent("onReturn", {
                    detail: {
                        filename: filename,
                        settings: settings
                    }
                }));
            }
        }

    }
    if (!customElements.get("com-biexcellence-openbi-sap-sac-export")) {
        customElements.define("com-biexcellence-openbi-sap-sac-export", BiExport);
    }

    // PUBLIC API

    globalThis.biExportGetHtml = globalThis.getHtml = getHtml;
    globalThis.biExportGetMetadata = getMetadata;

    // UTILS

    const cssUrlRegExp = /url\(["']?(.*?)["']?\)/ig;
    const base64DataUrlRegExp = /^data:[^,]*;base64,[\w+/=\s]*$/i; // no ) or quotes
    const contentDispositionUtf8FilenameRegExp = /filename\*=UTF-8''([\w%\-\.]+)(?:; ?|$)/i;
    const contentDispositionAsciiFilenameRegExp = /^filename=(["']?)(.*?[^\\])\1(?:; ?|$)/i;
    const htmlTextEscapeRegExp = /[&<>\u00A0]/g;
    const htmlTextEscapeTestRegExp = /[&<>\u00A0]/; // without the g flag, test() keeps no lastIndex state
    const htmlTextEscapes = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\u00A0": "&nbsp;" }; // \u00A0 = non-breaking space
    const rawTextElements = new Set(["iframe", "noembed", "noframes", "noscript", "plaintext", "script", "style", "xmp"]); // text is serialized as is
    const unicodeRegExp = /[\u00A0-\u{10FFFF}]/gu;
    const unicodeTestRegExp = /[\u00A0-\u{10FFFF}]/u; // without the g flag, test() keeps no lastIndex state
    const xhtmlNamespace = "http://www.w3.org/1999/xhtml";
    const voidElements = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

    function createGuid() {
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
            const r = Math.random() * 16 | 0, v = c === "x" ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    function getAppId(context) {
        if (!context && !(globalThis.sap && sap.fpa && sap.fpa.ui && sap.fpa.ui.infra && sap.fpa.ui.infra.common)) { // lite viewer
            return getAppIdLWV();
        }
        const app = (context || sap.fpa.ui.infra.common.getContext()).getInternalAppArguments(); // sap.fpa.ui.story.Utils.getInternalAppArguments()
        return app && (app.appId /* application */ || app.resource_id /* story */);
    }

    async function getMetadata(settings) {
        if (isLWV()) { // lite viewer: no UI5 story runtime
            return getMetadataLWV(settings);
        }

        let findAggregatedObjects;

        const shell = globalThis.commonApp && commonApp.getShell && commonApp.getShell();
        if (shell) { // old SAC
            findAggregatedObjects = fn => shell.findElements(true, fn); // could this also be findAggregatedObjects ?
        }
        if (!findAggregatedObjects) { // new SAC
            findAggregatedObjects = fn => sap.fpa.ui.story.Utils.getShellContainer().getCurrentPage().getComponentInstance().findAggregatedObjects(true, fn);
        }

        const documentContext = findAggregatedObjects(e => e.getMetadata().hasProperty("resourceType") && e.getProperty("resourceType") == "STORY")[0].getDocumentContext();
        const storyModel = documentContext.get("sap.fpa.story.getstorymodel");
        const entityService = documentContext.get("sap.fpa.bi.entityService");
        const filterService = documentContext.get("sap.fpa.bi.filter.filterService");
        const widgetControls = documentContext.get("sap.fpa.story.document.widgetControls");

        // only for applications (not stories)
        let app, appNames = Object.create(null);
        const outlineContainer = findAggregatedObjects(e => e.hasStyleClass && e.hasStyleClass("sapAppBuildingOutline"))[0]; // sId: "__container0"
        if (outlineContainer) { // outlineContainer has more recent data than applicationEntity during edit
            if (!app) {
                try {
                    app = outlineContainer.getReactProps().store.getState().globalState.instances.app["[{\"app\":\"MAIN_APPLICATION\"}]"]._usis; /* SAC 2021.5.1 */
                } catch (e) { /* ignore */ }
            }
            if (!app) {
                try {
                    app = outlineContainer.getReactProps().store.getState().globalState.instances.app["[{\"app\":\"MAIN_APPLICATION\"}]"]; /* old SAC */
                } catch (e) { /* ignore */ }
            }
        }
        if (!app) {
            const applicationEntity = storyModel.getApplicationEntity();
            if (applicationEntity) {
                app = applicationEntity.app;
            }
        }
        if (app) {
            const names = app.names;
            for (const key in names) {
                const name = names[key];
                const obj = JSON.parse(key).pop();
                const type = Object.keys(obj)[0];
                const id = obj[type];

                appNames[id] = {
                    type: type,
                    name: name
                };
            }
        }

        const components = {};
        await Promise.all(storyModel.getAllWidgets().map(async widget => {
            if (!widget) return; // might be undefined during edit

            const component = appNames[widget.id] || {
                type: widget.class
            };

            if (!component.name) { // try to find widget name in story
                const widgetElement = document.querySelector("[data-sap-widget-id='" + widget.id + "'] > .sapLumiraStoryLayoutCommonWidgetWrapper > [id^=__widget], [data-sap-widget-id='" + widget.id + "'] > [id^=__widget]");
                if (widgetElement) {
                    component.name = widgetElement.id;
                }
            }

            let includeData = true; // no settings => include everything
            if (settings) {
                // if widget is excluded, do not include information
                if (settings.formatSelectedWidget !== undefined &&
                    settings.formatSelectedWidget.length > 0 &&
                    settings.formatSelectedWidget.some(v => (v.id == widget.id || v.component == component.name) && v.isExcluded)
                ) {
                    return;
                }
                // if widget is not chosen, do not include additional lines
                if (settings.tablesSelectedWidget !== undefined) {
                    includeData = settings.tablesSelectedWidget.some(v => (v.id == widget.id || v.component == component.name) && !v.isExcluded);
                }
            }

            const widgetControl = widgetControls.filter(control => control.getWidgetId() == widget.id)[0];
            if (widgetControl && includeData) { // control specific stuff
                if (typeof widgetControl.getTableController == "function") { // table
                    extractTableWidgetData(widgetControl, component, settings && settings.tablesCellLimit);
                } else if (typeof widgetControl.getTablePlanningAdapter == "function") { // table2
                    await extractTable2WidgetData(widgetControl, component, settings && settings.tablesCellLimit);
                } else if (widgetControl.oViz) { // chart (viz)
                    extractChartWidgetData(widgetControl, component);
                } else if (widgetControl._vizBuilder || widgetControl._destroyViz) { // chart (viz2)
                    extractChart2WidgetData(widgetControl, component);
                }
            }

            components[widget.id] = component;
        }));

        // only for optimized stories
        const allICFilters = (filterService.getUQMStoryFiltersForIBN && filterService.getUQMStoryFiltersForIBN() || [])
            .filter(filter => !!(filter && filter.targetedEntity && filter.targetedEntity.entityId))
            .map(mapICFilterToStoryFilter); // map DimensionMemberICElement back to story filter...

        const datasources = {};
        entityService.getDatasets().forEach(datasetId => {
            const filters = storyModel.getAllFilterInfos(datasetId).map(filterInfo => filterInfo.filter.filters).flat(); // none optimized
            const icFilters = allICFilters.filter(filter => filter.datasetId == datasetId); // optimized
            const promptValues = storyModel.getDatasetPromptValues(datasetId); // documentContext.get("sap.bi.container.variables").getVariables(datasetId)

            const dataset = entityService.getDatasetById(datasetId);
            const modelData = dataset.idMapping.modelData;
            const modelId = (modelData.isRemote ?
                modelData.dataSource && modelData.dataSource.ObjectName :
                modelData.data && modelData.data.packageName && modelData.data.name && (modelData.data.packageName + ":" + modelData.data.name))
                || datasetId; // construct modelId

            datasources[modelId] = {
                name: dataset.name,
                description: dataset.description,
                model: dataset.model,
                filters: filters.concat(icFilters).concat(promptValues && promptValues.variables || [])
            };

            storyModel.getWidgetsByDatasetId(datasetId).forEach(widget => {
                const component = components[widget.id];
                if (component) {
                    component.datasource = modelId;
                }
            });
        });

        const result = {
            name: storyModel.getStoryTitle && storyModel.getStoryTitle(),
            components: components,
            datasources: datasources,
            pages: storyModel.getPages && storyModel.getPages().map(page => {
                return {
                    id: page.id,
                    title: page.title,
                    hidden: page.hidden
                };
            })
        };

        if (app) {
            result.vars = app.globalVars;
        }

        return result;
    }

    // #region LWV (lite viewer)

    /**
     * The lite viewer (LWV) is a react only runtime: no UI5 story, no documentContext / storyModel / entityService / widgetControls
     * and no sap.fpa.* at all. Everything is taken from the react props of the story components and the unified store instead.
     */
    function isLWV() {
        return !(globalThis.sap && sap.fpa && sap.fpa.ui) && !!document.querySelector("#lwv-container, .lwvStoryContainer");
    }

    function getReactFiber(element) {
        if (!element) return null;
        const fiberKey = Object.keys(element).find(key => key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$"));
        return fiberKey ? element[fiberKey] : null;
    }

    /** walks up the react tree starting at element and returns the first props matching the predicate */
    function findReactProps(element, predicate) {
        for (let node = getReactFiber(element); node; node = node.return) {
            const props = node.memoizedProps;
            if (props && typeof props === "object" && predicate(props)) {
                return props;
            }
        }
        return null;
    }

    /** walks down the react tree starting at element (depth first) and returns the first props matching the predicate */
    function findReactPropsBelow(element, predicate, maxNodes) {
        const stack = [getReactFiber(element)];
        let visited = 0;
        while (stack.length > 0 && visited++ < (maxNodes || 5000)) {
            const node = stack.pop();
            if (!node) continue;

            const props = node.memoizedProps;
            if (props && typeof props === "object" && predicate(props)) {
                return props;
            }
            if (node.sibling) stack.push(node.sibling);
            if (node.child) stack.push(node.child);
        }
        return null;
    }

    /**
     * chart (viz2) without a widget control (LWV): the viz ui component receives the same chartAreaUIProps.vizInstanceUIProps
     * as widgetControl._getUIProps() returns in the UI5 runtime (see extractChart2WidgetData).
     */
    function extractChart2WidgetDataLWV(widgetElement, component) {
        const uiProps = findReactPropsBelow(widgetElement, props => props.chartAreaUIProps && props.chartAreaUIProps.vizInstanceUIProps);
        const vizProps = uiProps && uiProps.chartAreaUIProps.vizInstanceUIProps;
        if (!vizProps || !vizProps.chartOptions) return; // not a chart / viz may not be initialized

        const chartOptions = Object.assign({}, vizProps.chartOptions); // do not modify the react props
        const titleElement = document.getElementById("widget_ui_title_" + widgetElement.getAttribute("data-sap-widget-id"));
        chartOptions.title = titleElement ? titleElement.textContent : undefined; // the title is a text entity in the store, take the rendered one
        component.chartDefinition = chartOptions;

        const resultSet = vizProps.uqmResultSet;
        if (resultSet) {
            component.data = resultSet.data;
            component.metadata = resultSet.metadata;
        }
    }

    /** collects the story level react props (page definition, entities, story ui) and the unified store */
    function getLWVContext() {
        const widgetElement = document.querySelector("[data-sap-widget-id]");
        if (!widgetElement) return null;

        let pageProps = null, storyUIProps = null, storyProps = null, store = null;
        for (let node = getReactFiber(widgetElement); node; node = node.return) {
            const props = node.memoizedProps;
            if (!props || typeof props !== "object") continue;

            if (!pageProps && props.pageDefinition && props.entities) pageProps = props; // page layout
            if (!storyUIProps && props.pageProps && props.variableProps) storyUIProps = props; // Story-UI
            if (!storyProps && props.storyId && "definitionWithBookmark" in props) storyProps = props; // story loader (name)
            if (!store && props.store && props.storyId) store = props.store; // unified store provider
        }
        if (!pageProps) return null;

        return {
            store: store,
            storyId: (storyProps && storyProps.storyId) || (storyUIProps && storyUIProps.storyId) || pageProps.storyId,
            storyName: storyProps && storyProps.name,
            entities: pageProps.entities || [],
            pageDefinition: pageProps.pageDefinition,
            pagesMetadata: (storyUIProps && storyUIProps.pageProps && storyUIProps.pageProps.pagesMetadata) || [],
            variableDatasets: (storyUIProps && storyUIProps.variableProps && storyUIProps.variableProps.variableDatasets) || [],
            applicationId: storyUIProps && storyUIProps.applicationId
        };
    }

    async function getMetadataLWV(settings) {
        const context = getLWVContext();
        if (!context) {
            console.warn("[biExport] LWV: story context not found.");
            return { components: {}, datasources: {}, pages: [] };
        }

        const entities = context.entities;
        const storyEntity = entities.find(entity => entity.type == "story");
        const applicationEntity = entities.find(entity => entity.app && (entity.id || "").endsWith(":application"));

        // application names (same as for the UI5 runtime)
        const app = applicationEntity && applicationEntity.app, appNames = Object.create(null);
        if (app && app.names) {
            for (const key in app.names) {
                const obj = JSON.parse(key).pop();
                const type = Object.keys(obj)[0];
                appNames[obj[type]] = {
                    type: type,
                    name: app.names[key]
                };
            }
        }

        // all widgets of all pages (storyModel.getAllWidgets())
        const pages = (storyEntity && storyEntity.data && storyEntity.data.pages) || (context.pageDefinition ? [context.pageDefinition] : []);
        const widgets = [];
        pages.forEach(page => {
            const pageWidgets = page.content && page.content.widgets;
            (Array.isArray(pageWidgets) ? pageWidgets : Object.values(pageWidgets || {})).forEach(widget => widget && widgets.push(widget));
        });

        const components = {};
        for (const widget of widgets) {
            const component = appNames[widget.id] || {
                type: widget.class
            };

            let includeData = true; // no settings => include everything
            if (settings) {
                // if widget is excluded, do not include information
                if (settings.formatSelectedWidget !== undefined &&
                    settings.formatSelectedWidget.length > 0 &&
                    settings.formatSelectedWidget.some(v => (v.id == widget.id || v.component == component.name) && v.isExcluded)
                ) {
                    continue;
                }
                // if widget is not chosen, do not include additional lines
                if (settings.tablesSelectedWidget !== undefined) {
                    includeData = settings.tablesSelectedWidget.some(v => (v.id == widget.id || v.component == component.name) && !v.isExcluded);
                }
            }

            if (includeData) { // control specific stuff (only rendered widgets of the current page have a DOM)
                const widgetElement = document.querySelector("[data-sap-widget-id='" + widget.id + "']");
                if (widgetElement) {
                    const reactTable = getTable2ReactTable({ getWidgetId: () => widget.id });
                    if (reactTable) { // table2
                        try {
                            await extractTable2ReactTableData(reactTable, widget.id, component, settings && settings.tablesCellLimit);
                        } catch (e) { console.error("[biExport] LWV: failed to extract table data. " + e); }
                    } else { // chart (viz2)
                        try {
                            extractChart2WidgetDataLWV(widgetElement, component);
                        } catch (e) { console.error("[biExport] LWV: failed to extract chart data. " + e); }
                    }
                }
            }

            components[widget.id] = component;
        }

        // filters: story / page filters are stored as IC filters (optimized story), prompts from the variable datasets
        const storyData = (storyEntity && storyEntity.data) || {};
        const allICFilters = [].concat(
            storyData.uqmStoryFilters || [],
            storyData.uqmStoryLAFilters || [],
            ...pages.map(page => (page.content && page.content.uqmPageFilters) || []),
            ...pages.map(page => (page.content && page.content.uqmLAPageFilters) || [])
        )
            .filter(filter => !!(filter && filter.targetedEntity && filter.targetedEntity.entityId))
            .map(mapICFilterToStoryFilter);

        const datasources = {};
        entities.filter(entity => entity.type == "dataset").forEach(dataset => {
            const datasetId = dataset.id;
            const modelData = dataset.data || {};
            const idMatch = /\[\/([^\/\]]+)\/([^\]]+?)(?:_qs)?\]$/.exec(datasetId); // planning:[TENANT][][/package/name_qs] => package:name
            const modelId = (modelData.isRemote ?
                modelData.dataSource && modelData.dataSource.ObjectName :
                modelData.packageName && modelData.name && (modelData.packageName + ":" + modelData.name))
                || (idMatch && idMatch[1] + ":" + idMatch[2]) || modelData.modelId || datasetId; // construct modelId

            const alias = entities.find(entity => entity.type == "datasetAlias" && entity.datasetId == datasetId);
            const promptValues = context.variableDatasets.find(variableDataset => variableDataset && (variableDataset.datasetId == datasetId || variableDataset.id == datasetId));

            datasources[modelId] = {
                name: modelData.modelId || (idMatch && idMatch[2]) || datasetId,
                description: alias && typeof alias.alias == "string" ? alias.alias.replace(/^"|"$/g, "") : undefined,
                model: undefined, // the LWV does not expose the json model
                filters: allICFilters.filter(filter => filter.datasetId == datasetId).concat(promptValues && promptValues.variables || [])
            };

            // widgets using this dataset
            entities.filter(entity => entity.datasets && entity.datasets.indexOf(datasetId) >= 0).forEach(entity => {
                widgets.filter(widget => widget.definition && (widget.definition.entityId == entity.id /* viz */ || widget.definition.tileId == entity.id /* table */ || widget.definition.id == entity.id))
                    .forEach(widget => { if (components[widget.id]) components[widget.id].datasource = modelId; });
            });
            widgets.forEach(widget => { // fallback: widget definition references the dataset directly
                const definition = JSON.stringify(widget.definition || {});
                if (components[widget.id] && !components[widget.id].datasource && definition.indexOf(datasetId) >= 0) {
                    components[widget.id].datasource = modelId;
                }
            });
        });

        const result = {
            name: context.storyName || document.title.replace(/ - [^-]+ - SAP Analytics Cloud$/, "") || (storyEntity && storyEntity.name), // the story entity only holds the initial title
            components: components,
            datasources: datasources,
            pages: (context.pagesMetadata.length > 0 ? context.pagesMetadata : pages).map(page => {
                return {
                    id: page.id,
                    title: page.title,
                    hidden: page.hidden
                };
            })
        };

        if (app) {
            result.vars = app.globalVars;
        }

        return result;
    }

    /** maps a DimensionMemberICElement (optimized story / LWV filter) back to a story filter */
    function mapICFilterToStoryFilter(filter) {
        const ids = JSON.parse(filter.targetedEntity.entityId).reduce((a, v) => Object.assign(a, v), {});
        return {
            "datasetId": ids.datasetId, // fake for easier use
            "attributeId": [
                ids.attributeId
            ],
            "exclude": filter.setSign == "EXCLUDING",
            "type": "filter",
            "entityId": [{
                "id": ids.dimensionId,
                "type": "dimension",
                "parentKey": {
                    "id": ids.datasetId,
                    "type": "dataset"
                }
            }],
            "answers": [{
                "function": "IN", // = EQUAL
                "arguments": filter.memberKeys
            }]
        };
    }

    /** the lite viewer has no sap.fpa.ui.infra.common.getContext(); its core Context lives in a webpack module (Configuration, FeatureToggle, Context, UserBase, ...) */
    function getLWVWebpackRequire() {
        const chunkName = Object.keys(globalThis).find(key => key.startsWith("webpackChunk"));
        if (!chunkName || !Array.isArray(globalThis[chunkName])) return null;

        let webpackRequire = null;
        globalThis[chunkName].push([[Symbol("biExport")], {}, require => { webpackRequire = require; }]);
        return webpackRequire;
    }

    let lwvCoreContext = null; // only a hit is cached: the webpack runtime / the re-export module may not be loaded yet on the first call
    function getLWVCoreContext() {
        if (lwvCoreContext) return lwvCoreContext;

        const webpackRequire = getLWVWebpackRequire();
        if (!webpackRequire || !webpackRequire.m) return null;

        for (const id in webpackRequire.m) { // the module ids change with every build => find the re-export module by its content
            const source = webpackRequire.m[id].toString();
            if (source.length < 20000 && source.includes("\"Context\"") && source.includes("\"UserBase\"") && source.includes("\"FeatureToggle\"")) {
                try {
                    const exports = webpackRequire(id);
                    if (exports && exports.Context && typeof exports.Context.getUser == "function" &&
                        (!globalThis.uqmFpaFeature || exports.FeatureToggle === globalThis.uqmFpaFeature) // same instance as the global feature toggle
                    ) {
                        lwvCoreContext = exports.Context;
                        break;
                    }
                } catch (e) { /* ignore */ }
            }
        }
        return lwvCoreContext;
    }

    /** application id (appId) / story id (resource_id) from the url (sap.fpa.ui.story.Utils.getInternalAppArguments() is not available in the lite viewer) */
    function getAppIdLWV() {
        const hash = decodeURIComponent(location.hash);
        const match = hash.match(/[;&?]appId=([^;&\/]+)/) || hash.match(/[;&?]resource_id=([^;&\/]+)/) || hash.match(/\/s2?\/([^\/;&?]+)/);
        return match ? match[1] : undefined;
    }

    /** user formatting (decimal / grouping separator, date format) of the current runtime, used by the export executor */
    function getUserFormatting() {
        if (globalThis.sap && sap.fpa && sap.fpa.ui && sap.fpa.ui.infra && sap.fpa.ui.infra.common) {
            return sap.fpa.ui.infra.common.getContext().getUserFormatting();
        }
        const context = getLWVCoreContext();
        if (context) {
            return (context.getUserFormatting || context.getUserFormattingWithoutDeepCopy).call(context);
        }
        const userParams = globalThis.FPA_SESSION && FPA_SESSION.userParams;
        if (userParams && userParams.DECIMAL_FORMAT) {
            return JSON.parse(userParams.DECIMAL_FORMAT);
        }
        return {};
    }
    globalThis.biExportGetUserFormatting = getUserFormatting;

    /** SAC user name of the current runtime, used by the export executor */
    function getUserName() {
        if (globalThis.sap && sap.fpa && sap.fpa.ui && sap.fpa.ui.infra && sap.fpa.ui.infra.common) {
            return sap.fpa.ui.infra.common.getContext().getUser().getUsername();
        }
        const context = getLWVCoreContext();
        if (context && context.getUser()) {
            return context.getUser().getUsername();
        }
        return globalThis.FPA_SESSION && FPA_SESSION.userParams && FPA_SESSION.userParams["X-ORCA-USERNAME"] || undefined;
    }
    globalThis.biExportGetUserName = getUserName;

    function getCurrentUserEmail() {
        try {
            if (globalThis.sap && sap.fpa && sap.fpa.ui && sap.fpa.ui.infra && sap.fpa.ui.infra.common) {
                return sap.fpa.ui.infra.common.getContext().getUser().getEmail();
            }
            const context = getLWVCoreContext();
            const user = context && context.getUser();
            if (user && (user.getEmail || user.getParamValue)) { // the lite viewer UserBase has no getEmail, the email is a user parameter
                return (user.getEmail ? user.getEmail() : user.getParamValue("EMAIL")) || "";
            }
            return globalThis.FPA_SESSION && FPA_SESSION.userParams && FPA_SESSION.userParams.EMAIL || "";
        } catch (e) {
            return "";
        }
    }

    // #endregion

    async function extractTable2WidgetData(widgetControl, component, tablesCellLimit) {
        const planningAdapter = widgetControl.getTablePlanningAdapter();
        if (!planningAdapter) return;

        const dataRegionResult = await planningAdapter.getDataRegionAsync();
        const region = dataRegionResult && dataRegionResult.dataRegion;

        // make sure table2 is rendered completely (same as for react tables in extractTableDataGrid, which needs a tableController / view)
        const reactTable = getTable2ReactTable(widgetControl);

        if (!region) { // no data region (e.g. table with custom cells only) => there is no grid model, take the data from the react table
            if (reactTable) {
                await extractTable2ReactTableData(reactTable, widgetControl.getWidgetId(), component, tablesCellLimit);
            }
            return;
        }

        // const gridData = widgetControl.getUnifiedStore().getState(widgetControl.getSelector("table2.v2.getGridData"));

        const grid = region.getGrid();

        let rendered = false;
        if (reactTable) {
            const dimensions = grid.calculateGridContentDimensions(true);
            const includeStyles = tablesCellLimit ? dimensions.row * dimensions.col < tablesCellLimit : true;
            if (includeStyles) {
                try {
                    await renderTable2Completely(reactTable, true);
                    rendered = true;
                } catch (e) { console.error("Failed to render table2 completely. " + e); }
            }
        }

        extractTableDataGrid(grid, region, component, tablesCellLimit);

        if (rendered) {
            await waitForTable2Rows(widgetControl.getWidgetId(), component.data && component.data.length);
        }
    }
    /**
     * table2 (UQM): the ReactTable instance (same class as for the optimized table) is owned by a react component and only registered
     * as external object in the unified store, so it is not reachable through the widget control. Find it through the react fiber of its DOM.
     */
    function getTable2ReactTable(widgetControl) {
        const root = document.querySelector("[data-sap-widget-id='" + widgetControl.getWidgetId() + "'] .reactTableComponent");
        if (!root) return null;

        const fiberKey = Object.keys(root).find(key => key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$"));
        for (let node = fiberKey && root[fiberKey]; node; node = node.return) {
            if (node.stateNode && node.stateNode.reactTable) {
                return node.stateNode.reactTable;
            }
        }
        return null;
    }
    /**
     * table2 (UQM): rows / columns are loaded incrementally into the grid data and the react table only renders the visible window.
     * Load everything (same path SAC uses for Ctrl+End) and, when includeStyles, disable the windowing so all cells end up in the DOM.
     */
    async function renderTable2Completely(reactTable, includeStyles) {
        const externalHandler = reactTable.externalHandler;
        // sequentially: when both run concurrently only the rows callback is invoked
        if (!reactTable.allRowsProcessed() && externalHandler.onAppendNewNumberOfRows) {
            await new Promise(resolve => externalHandler.onAppendNewNumberOfRows(Number.MAX_SAFE_INTEGER, resolve));
        }
        if (!reactTable.allColumnsProcessed() && externalHandler.onAppendNewNumberOfColumns) {
            await new Promise(resolve => externalHandler.onAppendNewNumberOfColumns(Number.MAX_SAFE_INTEGER, resolve));
        }

        if (!includeStyles) return; // cachedData is complete, keep the windowed rendering (plain table)

        reactTable.cachedData.rowContentLimitFactor = Number.MAX_VALUE;
        reactTable.tableDataWindowing.columnsWindowing.contentLimit = Number.MAX_VALUE;
        reactTable.setScrollTop(0);
        reactTable.setScrollLeft(0);
        reactTable.tableDataWindowing.updateIndicesForWindowing(reactTable.cachedData, 0, 0, reactTable.getCurrentGeneralSettings());
        reactTable.prepareDataAndRenderTable();
    }
    /**
     * table2 (UQM): prepareDataAndRenderTable only schedules the react render. Wait until the last extracted row is in the DOM,
     * otherwise the html only contains the visible window and the server has to create the remaining rows without their styles.
     */
    async function waitForTable2Rows(widgetId, rowCount, timeout = 5000) {
        if (!(rowCount > 0)) return;

        const selector = "[data-sap-widget-id='" + widgetId + "'] [data-tablerow='" + (rowCount - 1) + "']";
        const end = Date.now() + timeout;
        while (!document.querySelector(selector)) {
            if (Date.now() > end) {
                console.warn("[biExport] table2 " + widgetId + " was not rendered completely within " + timeout + " ms.");
                return;
            }
            await new Promise(resolve => setTimeout(resolve, 50));
        }
    }
    /**
     * table2 without a grid model (no data region): render completely and take the data from the react table (cachedData).
     */
    async function extractTable2ReactTableData(reactTable, widgetId, component, tablesCellLimit) {
        const cachedData = reactTable.cachedData;
        const rowCount = cachedData.totalNumberOfRows || cachedData.rows.length;
        const columnCount = cachedData.totalNumberOfColumns || cachedData.columnSettings.length;

        const includeStyles = tablesCellLimit ? rowCount * columnCount < tablesCellLimit : true;
        await renderTable2Completely(reactTable, includeStyles); // load all rows / columns; render them completely only when the cell limit is not exceeded (plain table otherwise)

        const rows = extractTable2CachedData(reactTable.cachedData);
        while (rows.length > 0 && rows[rows.length - 1].every(c => !c)) {
            rows.pop(); // remove empty rows at the end
        }
        component.data = rows;

        if (includeStyles) {
            await waitForTable2Rows(widgetId, rows.length);
        }
    }

    // react table CellType => biExportSACResultSet.CellType
    const REACT_TABLE_CELL_TYPES = {
        0: 8, // Value => DATA_CELL
        1: 0, // Header => GENERAL_CELL
        2: 8, // Input => DATA_CELL
        3: 8, // Chart => DATA_CELL
        5: 8, // Unbooked => DATA_CELL
        6: 8, // Threshold => DATA_CELL
        7: 8, // DataLocking => DATA_CELL
        8: 8, // Validation => DATA_CELL
        12: 16, // Attribute => ROW_DIMENSION_MEMBER_ATTR
        13: 0, // Empty => GENERAL_CELL
        14: 4, // RowDimHeader => ROW_DIMENSION_HEADER
        15: 5, // ColDimHeader => COL_DIMENSION_HEADER
        16: 7, // ColDimMember => COL_DIMENSION_MEMBER
        17: 6, // RowDimMember => ROW_DIMENSION_MEMBER
        18: 14, // AttributeRowDimHeader => ROW_DIMENSION_HEADER_ATTR
        19: 15, // AttributeColDimHeader => COL_DIMENSION_HEADER_ATTR
        20: 16, // AttributeRowDimMember => ROW_DIMENSION_MEMBER_ATTR
        21: 17, // AttributeColDimMember => COL_DIMENSION_MEMBER_ATTR
        22: 0, // Title => GENERAL_CELL
        23: 100, // Custom => CUSTOM_CELL
        25: 11, // Comment => COMMENT_CELL
        32: 18, // NewLineOnRow => ROW_DIMENSION_MEMBER_EDITABLE
        33: 19, // NewLineOnColumn => COL_DIMENSION_MEMBER_EDITABLE
        34: 4, // EmptyAxisRowHeader => ROW_DIMENSION_HEADER
        35: 5 // EmptyAxisColumnHeader => COL_DIMENSION_HEADER
    };

    function extractTable2CachedData(cachedData) {
        const rows = [];
        cachedData.rows.forEach((row, y) => {
            if (!row) return;
            const cells = rows[row.row !== undefined ? row.row : y] || (rows[row.row !== undefined ? row.row : y] = []);

            row.cells.forEach((cell, x) => {
                if (!cell || cell.cellType == 30 /* MergedDummyCell */) { // covered by a merged cell
                    cells[x] = null;
                    return;
                }

                let type = REACT_TABLE_CELL_TYPES[cell.cellType];
                if (type === undefined) type = 0; // GENERAL_CELL
                if ((type == 6 || type == 7) && cell.isInATotalsContext) {
                    type = type == 6 ? 20 /* ROW_DIMENSION_TOTAL_MEMBER */ : 21 /* COL_DIMENSION_TOTAL_MEMBER */;
                }

                let rawVal = cell.plain !== undefined ? cell.plain : null;
                if (type == 8 /* DATA_CELL */ && typeof rawVal == "string" && rawVal.trim() !== "" && !isNaN(Number(rawVal))) {
                    rawVal = Number(rawVal); // the grid model delivers numbers for data cells
                }
                const d = {
                    type: type,
                    rawVal: rawVal,
                    formattedValue: cell.formatted !== undefined && cell.formatted !== null ? String(cell.formatted) : ""
                };

                // calculate colspan / rowspan (merged.columns / merged.rows hold the number of additional columns / rows, like mergedCell.width / height of the grid model)
                const merged = cell.merged;
                if (merged && (merged.columns > 0 || merged.rows > 0)) {
                    d.colspan = (merged.columns || 0) + 1;
                    d.rowspan = (merged.rows || 0) + 1;
                }

                // get drill state / level
                if (type == 6 || type == 7 || type == 20 || type == 21) {
                    const dimension = cell.context && cell.context.dimensions && cell.context.dimensions[cell.context.dimensions.length - 1];
                    const level = dimension && dimension.member && dimension.member.level;
                    if (dimension && dimension.id) {
                        d.dimensionId = dimension.id;
                    }
                    if (cell.showDrillIcon) {
                        d.level = level || 0;
                        d.drillState = cell.expanded ? "E" : "C";
                    } else if (level > 0) {
                        d.level = level;
                        d.drillState = "L";
                    }
                }

                if (cell.thresholdRangeName) {
                    d.thresholdRangeName = cell.thresholdRangeName;
                }

                cells[x] = d;
            });
        });
        return rows;
    }
    function extractTableWidgetData(widgetControl, component, tablesCellLimit) {
        const tableController = widgetControl.getTableController();
        if (!tableController) return; // tableController may not be initialized

        //const metadata = tableController.getQueryDefinitionMap();

        const region = tableController.getActiveDataRegion();
        if (region) {
            const grid = region.getGrid();
            extractTableDataGrid(grid, region, component, tablesCellLimit, tableController);
        } else {
            const grid = widgetControl.getContent().getGridModel();
            extractTableDataGrid(grid, null, component, tablesCellLimit, tableController);
        }
    }

    function extractTableDataGrid(grid, region, component, tablesCellLimit, tableController) {
        //const thresholdManager = region.getThresholdManager();
        //const thresholdStyle = region.getThresholdStyle();
        //const repeatMembers = region.getRepeatMembers(); // show repeated members
        //let rowCount = grid.getMaxRows();
        //let columnCount = grid.getMaxColumns();

        let dimensions = grid.calculateGridContentDimensions(true);
        let rowCount = dimensions.row; // sometimes there are too many rows... // region.getHeight();
        let columnCount = dimensions.col; // region.getWidth();

        let includeStyles = tablesCellLimit ? rowCount * columnCount < tablesCellLimit : true;

        if (!includeStyles && region && region._oProcessor && region._oProcessor.currentResultSet) {
            const rows = extractTableResultSet(region._oProcessor.currentResultSet);
            if (region.getShowTitle() && region.getNewTableType && !region.getNewTableType()) { // only for non optimized table
                rows.unshift([{ type: 0 /* GENERAL_CELL */, rawVal: null, formattedValue: region.getTitle() }]);
            }
            component.data = rows;
            return;
        }

        const view = tableController && tableController.getView();
        if (includeStyles && view) {
            if (view.getReactTableWrapper) { // make sure react tables are rendered
                const reactTableWrapper = view.getReactTableWrapper();
                if (reactTableWrapper && reactTableWrapper.appendTableRows) {
                    const reactTable = reactTableWrapper.reactTable;
                    if (reactTable && reactTable.cachedData && reactTable.tableDataWindowing) {
                        reactTable.tableDataWindowing.columnsWindowing.contentLimit = Number.MAX_VALUE;
                        reactTable.cachedData.rowContentLimitFactor = Number.MAX_VALUE;
                    } else {
                        const tableData = reactTableWrapper.getTableData();
                        // tableData.widgetWidth = reactTableWrapper.reactTable.tableSizes.htmlTableWrapperWidth;
                        // tableData.widgetHeight = reactTableWrapper.reactTable.tableSizes.htmlTableWrapperHeight;
                        tableData.widgetWidth = Number.MAX_VALUE;
                        tableData.widgetHeight = Number.MAX_VALUE;
                    }
                    reactTableWrapper.appendTableRows(Number.MAX_VALUE);
                    includeStyles = false;
                }
            }
            // this somehow crashes the browser by deloitte
            if (view._oScrollableTable) { // make sure tables are rendered
                view._oScrollableTable.setResizeMode("dynamic");
                view._oScrollableTable.setDisplaySize(Number.MAX_VALUE, Number.MAX_VALUE);
                view._oScrollableTable.setTopLeftCell({ row: 0, col: 0 });
                view._oScrollableTable.redrawTable();
                includeStyles = false;
            }

            if (!includeStyles) {
                // rowCount / columnCount might have changed
                dimensions = grid.calculateGridContentDimensions(true);
                rowCount = dimensions.row;
                columnCount = dimensions.col;
            }
        }

        grid.finishPartialProcessing && grid.finishPartialProcessing(); // create all cells

        const rows = extractTableGrid(rowCount, columnCount, grid, includeStyles, tableController, view && view.getTableCellFactory());
        while (rows.length > 0 && rows[rows.length - 1].every(c => !c)) {
            rows.pop(); // remove empty rows at the end
        }
        component.data = rows;
    }
    function extractTableResultSet(resultSet) {
        const columnAxis = resultSet.getCursorColumnsAxis();
        const rowAxis = resultSet.getCursorRowsAxis();

        const columnDimensions = columnAxis.getRsDimensions();
        const rowDimensions = rowAxis.getRsDimensions();

        const columnDimensionsLength = columnDimensions.size();
        const rowDimensionsLength = rowDimensions.size();

        const dataColumnsLength = resultSet.getDataColumns();
        const dataRowsLength = resultSet.getDataRows();

        const rows = [];
        let x = 0, y = 0;

        // column members
        columnAxis.setTupleCursorBeforeStart();
        while (columnAxis.hasNextTuple()) {
            columnAxis.nextTuple();
            y = 0;

            while (columnAxis.hasNextTupleElement()) {
                const element = columnAxis.nextTupleElement();
                const d = { type: 7 }; // COL_DIMENSION_MEMBER
                extractTupleElement(columnAxis, element, d);
                (rows[y] || (rows[y] = [])).push(d);

                y++;
            }
        }

        // column headers
        if (columnDimensionsLength > 0) {
            for (y = 0; y < columnDimensionsLength; y++) {
                const columnDimension = columnDimensions.get(y);
                x = 0;

                rowAxis.setTupleCursorBeforeStart();
                if (rowAxis.hasNextTuple()) { // there is always one tuple
                    rowAxis.nextTuple();

                    if (rowAxis.hasNextTupleElement()) {
                        while (rowAxis.hasNextTupleElement()) {
                            rowAxis.nextTupleElement();

                            x++;
                            rows[y].unshift({
                                type: 0, // GENERAL_CELL
                                rawVal: "",
                                formattedValue: ""
                            });
                        }
                    } else {
                        x++;
                        rows[y].unshift({
                            type: 0, // GENERAL_CELL
                            rawVal: "",
                            formattedValue: ""
                        });
                    }
                }

                rows[y][x - 1] = {
                    type: 5, // COL_DIMENSION_HEADER
                    rawVal: columnDimension.getName(),
                    formattedValue: columnDimension.getText()
                };
            }
        }

        // row headers
        if (rowDimensionsLength > 0) {
            const row = [];

            for (x = 0; x < rowDimensionsLength; x++) {
                const rowDimension = rowDimensions.get(x);
                row.push({
                    type: 4, // ROW_DIMENSION_HEADER
                    rawVal: rowDimension.getName(),
                    formattedValue: rowDimension.getText()
                });
            }

            columnAxis.setTupleCursorBeforeStart();
            while (columnAxis.hasNextTuple()) { // there is always one tuple
                columnAxis.nextTuple();

                row.push({
                    type: 0, // GENERAL_CELL
                    rawVal: "",
                    formattedValue: ""
                });
            }

            rows.push(row);
        }

        // row members + data
        rowAxis.setTupleCursorBeforeStart();
        for (y = 0; y < dataRowsLength; y++) {
            const row = [];

            if (rowAxis.hasNextTuple()) { // there is always one tuple
                rowAxis.nextTuple();

                if (rowAxis.hasNextTupleElement()) {
                    while (rowAxis.hasNextTupleElement()) {
                        const element = rowAxis.nextTupleElement();
                        const d = { type: 6 }; // ROW_DIMENSION_MEMBER
                        extractTupleElement(rowAxis, element, d);
                        row.push(d);
                    }
                } else { // fake empty cell when there is now row dim
                    row.push({
                        type: 0, // GENERAL_CELL
                        rawVal: "",
                        formattedValue: ""
                    });
                }
            }

            for (x = 0; x < dataColumnsLength; x++) {
                const dataCell = resultSet.getDataCell(x, y);
                let rawVal = null;
                let formattedValue = rawVal;
                let type = 99; // NULL_CELL

                let valueException = dataCell.getValueException();
                if (valueException == sap.firefly.ValueException.NORMAL || valueException == sap.firefly.ValueException.ZERO) {
                    rawVal = dataCell.getValue();
                    formattedValue = dataCell.getFormattedValue();
                    type = 8; // DATA_CELL

                    let currencyUnit = dataCell.getCurrencyUnit();
                    if (currencyUnit) {
                        let prefix = currencyUnit.getPrefix();
                        if (prefix) {
                            formattedValue = prefix + formattedValue;
                        }
                        let suffix = currencyUnit.getSuffix();
                        if (suffix) {
                            formattedValue = formattedValue + suffix;
                        }
                    }
                }

                row.push({
                    type: type,
                    rawVal: rawVal,
                    formattedValue: formattedValue
                });
            }

            rows.push(row);
        }

        return rows;

        function extractTupleElement(axis, element, d) {
            while (axis.hasNextFieldValue()) {
                const fieldValue = axis.nextFieldValue();

                let fieldType = fieldValue.getField().getPresentationType(), parentType;
                while ((parentType = fieldType.getParent())) {
                    fieldType = parentType;
                }
                const fieldTypeName = fieldType.getName();

                if (fieldTypeName == "AbstractKey") {
                    d.rawVal = fieldValue.getFormattedValue();
                } else if (fieldTypeName == "AbstractText") {
                    d.formattedValue = fieldValue.getFormattedValue() || d.rawVal;
                }
            }

            if (d.formattedValue && d.formattedValue.startsWith("[") && d.formattedValue.endsWith("]")) {
                const index = d.formattedValue.lastIndexOf("&["); // hierarchy values might have this structure: [Root].[Parent].[Parent].&[Child]
                if (index >= 0) {
                    d.formattedValue = d.formattedValue.substring(index + 2, d.formattedValue.length - 1);
                }
            }

            const drillState = element.getDrillState();
            if (drillState) {
                const level = element.getDisplayLevel();
                switch (drillState.getName()) {
                    case "Leaf":
                        if (level > 0) {
                            d.level = level;
                            d.drillState = "L";
                        }
                        break;
                    case "Collapsed":
                        d.level = level;
                        d.drillState = "C";
                        break;
                    case "Expanded":
                        d.level = level;
                        d.drillState = "E";
                        break;
                }
            }
        }
    }
    function extractTableGrid(rowCount, columnCount, grid, includeStyles, tableController, tableCellFactory) {
        const rowSizes = grid.getRows();
        const columnSizes = grid.getColumns();
        const mergedCells = grid.getMergedCells();

        const rows = [];
        for (let y = 0; y < rowCount; y++) {
            for (let x = 0; x < columnCount; x++) {
                const cell = grid.getCellByCoord({ x: x, y: y });
                if (!cell) { /* empty custom cell */
                    (rows[y] || (rows[y] = []))[x] = null;
                    continue;
                }

                const d = {
                    type: cell.getType ? cell.getType() : 100 /* custom cell */,
                    rawVal: cell.getRawVal ? cell.getRawVal() : cell.getVal() /* custom cell */,
                    formattedValue: cell.getFormattedValue()
                };

                if (cell.getScale) {
                    d.scale = cell.getScale() || undefined;
                }
                if (cell.getRefIndex) {
                    d.refIndex = cell.getRefIndex() || undefined;
                }
                if (cell.getTotalCell) {
                    d.total = cell.getTotalCell() || undefined;
                } else if (cell.isTotalCell) { /* custom cell */
                    d.total = cell.isTotalCell() || undefined;
                }
                if (cell.getHasNOPNullValue) {
                    d.hasNOPNullValue = cell.getHasNOPNullValue() || undefined;
                }
                if (cell.getDimensionId) {
                    d.dimensionId = cell.getDimensionId() || undefined;
                }

                // calculate colspan / rowspan
                const key = cell.getKey();
                if (key in mergedCells) {
                    const mergedCell = mergedCells[key];
                    if (mergedCell) {
                        d.colspan = mergedCell.width + 1;
                        d.rowspan = mergedCell.height + 1;
                    }
                }

                // get drill state / level
                if (cell.getFlags && cell.getLevel) {
                    const level = cell.getLevel();
                    switch (cell.getFlags()) {
                        case 0:
                            if (level > 0) {
                                d.level = level;
                                d.drillState = "L";
                            }
                            break;
                        case 1:
                            d.level = level;
                            d.drillState = "C";
                            break;
                        case 2:
                            d.level = level;
                            d.drillState = "E";
                            break;
                    }
                }

                // get threshold
                if (cell.getAppliedThreshold) {
                    const appliedThreshold = cell.getAppliedThreshold();
                    const threshold = appliedThreshold.threshold;
                    if (threshold) {
                        d.thresholdInterval = threshold.intervals[appliedThreshold.intervalId];
                    }
                }

                // get effective style
                if (includeStyles && tableController) {
                    const style = tableController.getEffectiveCellStyle(cell);
                    delete style["cellChartSetting"]; // remove unused styles to reduce size
                    if (style["number"] && style["number"]["typeSettings"]) {
                        style["number"]["typeSettings"] = [style["number"]["typeSettings"][0]];
                    }
                    d.style = style;

                    // none optimized table
                    if (tableCellFactory && tableCellFactory._oGlobalTableViewMode) {
                        d.html = tableCellFactory.generateDivStringFromCellContent({
                            tableRow: y,
                            tableCol: x,
                            globalRow: y,
                            globalCol: x,
                            colspan: d.colspan,
                            rowspan: d.rowspan,
                            // referencedRow: null,
                            // referencedCol: null,
                            hidden: false,
                            height: rowSizes[y] && rowSizes[y].data.size,
                            width: columnSizes[x] && columnSizes[x].data.size
                        }) || undefined;
                    }
                }

                (rows[y] || (rows[y] = []))[x] = d;
            }
        }
        return rows;
    }

    function extractChartWidgetData(widgetControl, component) {
        const infoChart = widgetControl.oViz.infoChart();
        if (!infoChart) return; // infoChart may not be initialized

        const vizOptions = infoChart.vizOptions();
        const data = vizOptions.data.data();

        component.chartDefinition = {
            bindings: vizOptions.bindings,
            properties: vizOptions.properties,
            scales: vizOptions.scales,
            size: vizOptions.size,
            title: vizOptions.title,
            type: vizOptions.type,
            coloration: vizOptions.coloration
        };

        component.data = data.data;
        component.metadata = data.metadata;
    }

    function extractChart2WidgetData(widgetControl, component) {
        const props = widgetControl._getUIProps();
        const vizProps = props && props.chartAreaUIProps && props.chartAreaUIProps.vizInstanceUIProps;
        if (!vizProps) return; // viz may not be initialized

        // const instanceId = widgetControl.getInstanceId();
        // const unifiedStore = widgetControl.getUnifiedStore();
        // const viz2StoryEntityInterfaces = widgetControl.getStoreEntityInterface().viz2.v1;

        const chartOptions = vizProps.chartOptions; // unifiedStore.getState(viz2StoryEntityInterfaces.getChartOptions, instanceId)
        chartOptions.title = widgetControl.getTitle(); // unifiedStore.getState(viz2StoryEntityInterfaces.getTitleDisplayText, instanceId);
        component.chartDefinition = chartOptions;

        //const resultSets = unifiedStore.getState(viz2StoryEntityInterfaces.getDecoratedResultSets, instanceId);
        const resultSet = vizProps.uqmResultSet; // resultSets && resultSets.uqmResultSet && resultSets.uqmResultSet.resultSet;
        if (resultSet) {
            component.data = resultSet.data;
            component.metadata = resultSet.metadata;
        }
    }

    async function getHtml(settings) {
        const html = [];
        const promises = [];

        const resources = new HtmlResources();

        cloneNode(document.documentElement, html, promises, resources, settings || {});

        await Promise.all(promises);

        if (resources.headIndex) {
            html[resources.headIndex] = await resources.headStyles();
        }

        if (document.doctype && typeof XMLSerializer != "undefined") { // <!DOCTYPE html>
            html.unshift(new XMLSerializer().serializeToString(document.doctype));
        }

        return html.join("");
    }

    // the downloads and parsed stylesheets of one getHtml call
    class HtmlResources {
        headIndex = 0; // index of the placeholder in html that headStyles() fills

        #dataUrls = Object.create(null);
        #cssVariables = new Map(); // a Map, as data urls are long keys
        #cssVariableDeclarations = [];
        #cssTexts = new WeakMap();
        #sheetIds = new WeakMap();
        #sheets = []; // css text promises, by sheet id

        // fonts and images repeat across stylesheets and rows, download each url once
        dataUrl(url) {
            return this.#dataUrls[url] || (this.#dataUrls[url] = getUrlAsDataUrl(url));
        }

        // var(--openbidataurl-n), declared once in headStyles() however often the url is used;
        // a data url is declared as it is (page css often repeats the same image in many rules)
        cssVariable(url) {
            let result = this.#cssVariables.get(url);
            if (!result) {
                const index = this.#cssVariableDeclarations.length;
                this.#cssVariableDeclarations.push(""); // placeholder, stays empty if the url fails to load
                const name = "--openbidataurl-" + index;
                result = (url.startsWith("data:") ? Promise.resolve(url) : this.dataUrl(url)).then(d => {
                    this.#cssVariableDeclarations[index] = name + ":url(" + d + ");";
                    return "var(" + name + ")";
                });
                this.#cssVariables.set(url, result);
            }
            return result;
        }

        // UI5 web components share constructed stylesheets across all their shadow roots, parse each sheet once
        cssText(sheet, baseUrl) {
            let result = this.#cssTexts.get(sheet);
            if (!result) {
                result = readCssText(sheet, baseUrl, this);
                this.#cssTexts.set(sheet, result);
            }
            return result;
        }

        // id of a stylesheet adopted by shadow roots: headStyles() writes it once,
        // the export adopts it into every shadow root that references the id
        sheetId(sheet, baseUrl) {
            let id = this.#sheetIds.get(sheet);
            if (id === undefined) {
                id = this.#sheets.length;
                this.#sheets.push(this.cssText(sheet, baseUrl));
                this.#sheetIds.set(sheet, id);
            }
            return id;
        }

        // the <style> declaring the css variables and the shared stylesheets, once all other promises finished
        async headStyles() {
            // media="not all": the shared stylesheets belong to shadow roots and must not apply to the document
            const sheets = (await Promise.all(this.#sheets)).map((css, id) => "<style data-biexport-sheet=\"" + id + "\" media=\"not all\">" + css + "</style>");
            const declarations = this.#cssVariableDeclarations.filter(d => d); // complete only now, the sheets might use urls
            return (declarations.length > 0 ? "<style>:root{\n" + declarations.join("\n") + "\n}</style>" : "") + sheets.join("");
        }
    }

    function cloneNode(node, html, promises, resources, settings) {
        const nodeType = node.nodeType;
        if (nodeType == 3 || nodeType == 4) { // TEXT, CDATA_SECTION
            let value = node.nodeValue;
            const parent = node.parentNode;
            if (!parent || parent.namespaceURI != xhtmlNamespace || !rawTextElements.has(parent.localName)) { // the parent might be a ShadowRoot
                value = escapeText(value);
            }
            html.push(value);
            return;
        }
        if (nodeType != 1) return; // COMMENT, PROCESSING_INSTRUCTION, ...

        let tagName = node.tagName;
        if (tagName == "SCRIPT" || tagName == "UI5-SHARED-RESOURCES") return; // ignore
        if (tagName == "SOURCE" && node.parentNode && node.parentNode.tagName == "PICTURE") return; // the <img> carries the chosen source

        let name = node.localName;
        let content = null;
        let attributes = Object.create(null);
        for (let i = 0; i < node.attributes.length; i++) {
            const attribute = node.attributes[i];
            attributes[attribute.name] = attribute.value;
        }

        switch (tagName) {
            case "INPUT":
                if (node.type == "password") {
                    delete attributes["value"]; // never export passwords
                } else {
                    attributes["value"] = node.value;
                }
                delete attributes["checked"];
                if (node.checked) {
                    attributes["checked"] = "checked";
                }
                if (node.indeterminate) {
                    attributes["data-biexport-indeterminate"] = ""; // a property only, the export restores it
                }
                break;
            case "OPTION":
                delete attributes["selected"];
                if (node.selected) {
                    attributes["selected"] = "selected";
                }
                break;
            case "TEXTAREA":
                content = escapeText(node.value);
                break;
            case "CANVAS":
                try {
                    const src = node.toDataURL("image/png"); // throws for a canvas tainted by a cross-origin image
                    tagName = "IMG";
                    name = "img";
                    attributes["src"] = src;
                } catch (e) {
                    // keep the <canvas>
                }
                break;
            case "IMG": {
                const src = node.currentSrc || node.src;
                if (src) {
                    // the browser rendering the export might choose a different (relative) candidate
                    delete attributes["srcset"];
                    delete attributes["sizes"];
                    attributes["src"] = src.startsWith("data:") ? src : resources.dataUrl(src).then(d => d, () => src);
                }
                break;
            }
            case "image": // SVG
                for (const attributeName of ["href", "xlink:href"]) {
                    const href = attributes[attributeName];
                    if (href && !href.startsWith("data:")) {
                        const src = toAbsoluteUrl(node.baseURI, href);
                        attributes[attributeName] = resources.dataUrl(src).then(d => d, () => src);
                    }
                }
                break;
            case "LINK":
                if (node.rel == "preload") {
                    return; // ignore
                }
            // fallthrough
            case "STYLE":
                const sheet = node.sheet;
                if (sheet) {
                    if (sheet.disabled) {
                        return; // disabled or alternate stylesheet
                    }

                    // always download relative stylesheets
                    const relative = sheet.href && attributes["href"] && sheet.href != attributes["href"];
                    // always parse local stylesheets as they might be dynamic
                    const dynamic = !sheet.href && sheet.cssRules && sheet.cssRules.length > 0;

                    if (dynamic || relative || settings.parse_css) {
                        content = resources.cssText(sheet, node.baseURI);

                        if (name != "style") {
                            const media = attributes["media"];
                            name = "style";
                            attributes = Object.create(null);
                            if (media) {
                                attributes["media"] = media;
                            }
                        }
                    }
                }
                break;
        }

        // without parse_css still for data urls: SAC repeats the same images in the style of many elements
        if (attributes["style"] && (settings.parse_css || attributes["style"].includes("data:"))) {
            attributes["style"] = parseCssStyle(node.style, node.baseURI, resources);
        }

        html.push("<");
        html.push(name);
        for (const name in attributes) {
            const value = attributes[name];

            html.push(" ");
            html.push(name);
            html.push("=\"");
            if (value.then) {
                const index = html.length;
                html.push(""); // placeholder
                promises.push(value.then(v => html[index] = escapeAttribute(v)));
            } else {
                html.push(escapeAttribute(value));
            }
            html.push("\"");
        }

        // mark shadowRoot with custom data- attribute, the export rebuilds the shadow root from it
        const shadowRoot = content === null ? node.shadowRoot : null;
        if (shadowRoot) {
            html.push(" data-biexport-shadow-root");
        }

        html.push(">");
        if (content !== null) {
            if (content.then) {
                const index = html.length;
                html.push(""); // placeholder
                promises.push(content.then(c => html[index] = c));
            } else {
                html.push(content);
            }
        } else {
            if (tagName == "HEAD") {
                resources.headIndex = html.length;
                html.push(""); // placeholder for cssVariables
            }

            if (shadowRoot) {
                // UI5 web components adopt the same stylesheets in every instance, write each once (headStyles) and reference it
                for (let i = 0; i < shadowRoot.adoptedStyleSheets.length; i++) {
                    html.push("<biexport-adopted-sheet sheet=\"" + resources.sheetId(shadowRoot.adoptedStyleSheets[i], node.baseURI) + "\"></biexport-adopted-sheet>");
                }

                for (let child = shadowRoot.firstChild; child; child = child.nextSibling) {
                    cloneNode(child, html, promises, resources, settings);
                }

                // light children are slotted into the shadow root, the export moves them back out of this wrapper
                if (node.firstChild) {
                    html.push("<biexport-light-dom>");
                }
            }

            for (let child = node.firstChild; child; child = child.nextSibling) {
                cloneNode(child, html, promises, resources, settings);
            }

            if (shadowRoot && node.firstChild) {
                html.push("</biexport-light-dom>");
            }

            if (tagName == "HEAD") {
                for (let i = 0; i < document.adoptedStyleSheets.length; i++) {
                    const sheet = document.adoptedStyleSheets[i];
                    html.push("<style>");
                    const index = html.length;
                    html.push(""); // placeholder
                    promises.push(resources.cssText(sheet, node.baseURI).then(c => html[index] = c));
                    html.push("</style>");
                }
            }
        }

        if (node.namespaceURI != xhtmlNamespace || !voidElements.has(name)) { // void elements have no end tag
            html.push("</");
            html.push(name);
            html.push(">");
        }
    }

    function escapeText(value) {
        // most text has nothing to escape, test() is about 2.5x faster than a replace() that finds nothing
        return htmlTextEscapeTestRegExp.test(value) ? value.replace(htmlTextEscapeRegExp, c => htmlTextEscapes[c]) : value;
    }

    function escapeAttribute(value) {
        return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    }

    function readCssText(sheet, baseUrl, resources) {
        try {
            return parseCssRules(sheet.cssRules, sheet.href || baseUrl, resources); // sheet.cssRules might throw
        } catch (e) {
            if (sheet.href) { // download external stylesheets
                return fetch(sheet.href).then(r => {
                    if (!r.ok) throw new Error(r.status + " " + sheet.href);
                    return r.text();
                }).then(t => {
                    const style = document.createElement("style");
                    style.appendChild(document.createTextNode(t));
                    const doc = document.implementation.createHTMLDocument("");
                    doc.head.appendChild(document.createElement("base")).href = sheet.href;
                    doc.body.appendChild(style);
                    return resources.cssText(style.sheet, sheet.href);
                }, reason => {
                    return "";
                });
            }
        }
        return Promise.resolve("");
    }
    function parseCssRules(rules, baseUrl, resources) {
        const promises = [];
        const css = [];

        for (let i = 0; i < rules.length; i++) {
            const rule = rules[i];

            if (rule.type != CSSRule.STYLE_RULE && !rule.style && typeof CSSGroupingRule != "undefined" && rule instanceof CSSGroupingRule) { // @media, @supports, @layer, @container, @scope, ...
                const cssText = rule.cssText;
                css.push(cssText.substring(0, cssText.indexOf("{") + 1)); // prelude
                if (rule.cssRules && rule.cssRules.length) {
                    const index = css.length;
                    css.push(""); // placeholder
                    promises.push(parseCssRules(rule.cssRules, baseUrl, resources).then(c => css[index] = c));
                }
                css.push("}");
            } else if (rule.type == CSSRule.IMPORT_RULE) { // @import
                const index = css.length;
                css.push(""); // placeholder
                // without a styleSheet (e.g. cross-origin), a stand-in whose cssRules throw makes readCssText download the href
                const sheet = rule.styleSheet || Object.defineProperty({ href: rule.href && toAbsoluteUrl(baseUrl, rule.href) }, "cssRules", { get: () => { throw new Error() } });
                promises.push(resources.cssText(sheet, baseUrl).then(c => css[index] = c));
            } else if (rule.type == CSSRule.STYLE_RULE) {
                css.push(rule.selectorText);
                css.push(" {");
                const value = parseCssStyle(rule.style, baseUrl, resources);
                if (value.then) {
                    const index = css.length;
                    promises.push(value.then(s => css[index] = s));
                }
                css.push(value); // placeholder
                if (rule.cssRules && rule.cssRules.length) { // nested selectors
                    const index = css.length;
                    css.push(""); // placeholder
                    promises.push(parseCssRules(rule.cssRules, baseUrl, resources).then(c => css[index] = c));
                }
                css.push("}");
            } else if (rule.type == CSSRule.FONT_FACE_RULE) {
                css.push("@font-face {");
                const value = parseCssStyle(rule.style, baseUrl, resources);
                if (value.then) {
                    const index = css.length;
                    promises.push(value.then(s => css[index] = s));
                }
                css.push(value); // placeholder
                css.push("}");
            } else {
                css.push(rule.cssText);
            }
        }

        return Promise.all(promises).then(() => css.join(""));
    }
    function parseCssStyle(style, baseUrl, resources) {
        // most declaration blocks need neither url rewriting nor unicode escaping, and cssText keeps their
        // shorthands: border stays one declaration instead of its ~20 longhands
        const cssText = style.cssText;
        if (!cssText.includes("url(") && !unicodeTestRegExp.test(cssText)) {
            return cssText;
        }

        let promises;
        const css = [];

        for (let i = 0; i < style.length; i++) {
            const name = style[i]
            const value = style.getPropertyValue(name);
            const priority = style.getPropertyPriority(name);
            css.push(name);
            css.push(":");
            let lastValueIndex = 0;
            if (value.includes("url(")) { // background, src, mask, cursor, content, custom properties, ...
                for (const match of value.matchAll(cssUrlRegExp)) { // fonts can have more than one url
                    const result = match[0];
                    const url = match[1];
                    if (!url || url.startsWith("#")) { // a reference into the document (e.g. url(#gradient))
                        continue;
                    }
                    const isDataUrl = url.startsWith("data:");
                    // a data url stays inline in src (fonts can't use css variables), and unless it is base64,
                    // as cssUrlRegExp ends a url at the first ")" which other data urls (e.g. svg) may contain
                    if (isDataUrl && (name == "src" || !base64DataUrlRegExp.test(url))) {
                        continue;
                    }

                    if (lastValueIndex != match.index) {
                        css.push(escapeCssUnicode(value.substring(lastValueIndex, match.index))); // prefix
                    }
                    lastValueIndex = match.index + result.length;

                    const index = css.length;
                    css.push(result); // placeholder
                    if (isDataUrl) {
                        (promises || (promises = [])).push(resources.cssVariable(url).then(v => css[index] = v));
                        continue;
                    }
                    const absoluteUrl = toAbsoluteUrl(baseUrl, url);
                    if (name == "src") { // src (e.g. in @font-face) can't use css variables...
                        (promises || (promises = [])).push(resources.dataUrl(absoluteUrl).then(d => css[index] = "url(" + d + ")", () => css[index] = "url(\"" + absoluteUrl + "\")"));
                    } else {
                        (promises || (promises = [])).push(resources.cssVariable(absoluteUrl).then(v => css[index] = v, () => css[index] = "url(\"" + absoluteUrl + "\")"));
                    }
                }
            }
            if (lastValueIndex != value.length) {
                css.push(escapeCssUnicode(value.substring(lastValueIndex, value.length))); // suffix
            }
            if (priority == "important") {
                css.push("!important");
            }
            css.push(";");
        }

        if (promises) {
            return Promise.all(promises).then(() => css.join(""));
        }
        return css.join("");
    }

    function escapeCssUnicode(value) {
        // the space terminates the escape, otherwise a following hex digit or space would become part of it
        return value.replaceAll(unicodeRegExp, c => "\\" + c.codePointAt(0).toString(16) + " ");
    }

    function toAbsoluteUrl(baseUrl, url) {
        try {
            return new URL(url, baseUrl).href;
        } catch (e) {
            return url;
        }
    }

    async function getUrlAsDataUrl(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(response.status + " " + url);
        const blob = await response.blob();
        return await new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.onload = () => {
                resolve(fileReader.result);
            };
            fileReader.onerror = () => {
                reject(new Error("Failed to convert URL to data URL: " + url));
            };
            fileReader.readAsDataURL(blob);
        });
    }

    function parseContentDispositionFilename(disposition) {
        if (!disposition) return;
        const matchesUtf8Filename = contentDispositionUtf8FilenameRegExp.exec(disposition);
        if (matchesUtf8Filename) {
            return decodeURIComponent(matchesUtf8Filename[1]);
        }
        const filenameStart = disposition.toLowerCase().indexOf("filename=");
        if (filenameStart >= 0) {
            const matchesAsciiFilename = contentDispositionAsciiFilenameRegExp.exec(disposition.slice(filenameStart));
            if (matchesAsciiFilename) {
                return matchesAsciiFilename[2];
            }
        }
    }

    function createFileList(content, name, type) {
        const file = new File([content], name, { type: type, lastModified: Date.now() });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        return dataTransfer.files;
    }

    function compressGzip(content) {
        const blob = new Blob([content]);
        const compress = blob.stream().pipeThrough(new CompressionStream("gzip"));
        return new Response(compress).blob();
    }

})();
