using { my.product as db } from '../db/schema.cds';

@path : '/service/ProductService'
service ProductService
{
    entity WizardSteps as projection on db.WizardSteps;
    entity WizardFields as projection on db.WizardFields;
    entity Products as projection on db.Products;
}

annotate ProductService with @requires :
[
    'authenticated-user'
];
