namespace my.product;

entity WizardSteps {
  key ID          : UUID;
      productType : String;
      stepNo      : Integer;
      title       : String;
      visible     : Boolean;
}

entity WizardFields {
  key ID          : UUID;
      stepNo      : Integer;
      label       : String;
      fieldPath   : String;
      type        : String;   // Input | Number | Select
      required    : Boolean;
}

entity Products {
  key ID       : UUID;
      name     : String;
      category : String;
      price    : Decimal(9,2);
      currency : String;
}