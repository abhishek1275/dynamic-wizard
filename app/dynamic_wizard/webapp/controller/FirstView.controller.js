sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/WizardStep",
    "sap/ui/layout/form/SimpleForm",
    "sap/m/Label",
    "sap/m/Input",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (
    Controller,
    WizardStep,
    SimpleForm,
    Label,
    Input,
    JSONModel,
    Filter,
    FilterOperator,
    MessageToast,
    MessageBox
) {
    "use strict";

    return Controller.extend("sap.ui.dynamicwizard.controller.FirstView", {

        onInit: function () {
            // Model to store user-entered product data
            const oProductModel = new JSONModel({});
            this.getView().setModel(oProductModel, "productModel");

            this._loadWizardSteps();
        },

        // =============================
        // Load Steps from Backend
        // =============================
        _loadWizardSteps: function () {
            const oODataModel = this.getView().getModel();
            const oWizard = this.byId("wizard");

            oODataModel.read("/WizardSteps", {
                success: (oData) => {
                    oData.results
                        .sort((a, b) => a.stepNo - b.stepNo)
                        .forEach(oStep => {
                            if (oStep.visible) {
                                this._createWizardStep(oStep, oWizard);
                            }
                        });
                }
            });
        },

        // =============================
        // Create Wizard Step
        // =============================
        _createWizardStep: function (oStep, oWizard) {

            const oWizardStep = new WizardStep({
                title: oStep.title,
                validated: false
            });

            const oForm = new SimpleForm({
                editable: true,
                layout: "ResponsiveGridLayout",
                singleContainerFullSize: true
            });

            oWizardStep.addContent(oForm);
            oWizard.addStep(oWizardStep);

            this._loadFields(oStep.stepNo, oForm, oWizardStep);
        },

        // =============================
        // Load Fields for Step
        // =============================
        _loadFields: function (iStepNo, oForm, oWizardStep) {
            const oODataModel = this.getView().getModel();

            oODataModel.read("/WizardFields", {
                filters: [
                    new Filter("stepNo", FilterOperator.EQ, iStepNo)
                ],
                success: (oData) => {
                    oData.results.forEach(oField => {
                        this._createField(oField, oForm, oWizardStep);
                    });
                }
            });
        },

        // =============================
        // Create Field Dynamically
        // =============================
        _createField: function (oField, oForm, oWizardStep) {

            oForm.addContent(new Label({ text: oField.label }));

            let oControl;

            switch (oField.type) {
                case "Number":
                    oControl = new Input({ type: "Number" });
                    break;
                default:
                    oControl = new Input();
            }

            oControl.setRequired(oField.required);

            // Bind value to productModel
            oControl.bindValue(`productModel>/${oField.fieldPath}`);

            oControl.attachLiveChange(() => {
                this._validateStep(oForm, oWizardStep);
            });

            oForm.addContent(oControl);
        },

        // =============================
        // Step Validation
        // =============================
        _validateStep: function (oForm, oWizardStep) {
            const aRequiredInputs = oForm.getContent()
                .filter(c => c instanceof Input && c.getRequired());

            const bValid = aRequiredInputs.every(i => i.getValue());
            oWizardStep.setValidated(bValid);
        },

        // =============================
        // Finish → Save to CAP
        // =============================
        onFinish: function () {
            const oData = this.getView()
                .getModel("productModel")
                .getData();

            this.getView().getModel().create("/Products", oData, {
                success: () => {
                    MessageToast.show("Product created successfully");
                },
                error: () => {
                    MessageBox.error("Error while saving product");
                }
            });
        }
    });
});
