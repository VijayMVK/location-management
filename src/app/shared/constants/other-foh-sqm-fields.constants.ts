import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';

export const OTHER_FOH_FIELDS: ILocationSizeRightPanelField[] = [
    {
        fieldLabel: 'Marketing Promotions',
        field: 'marketingPromotions',
        displayedField: 'marketingPromotionsDisplayed',
        rgbValue: '#A40101'
    },
    {
        fieldLabel: 'Cash/Pos',
        field: 'cashPos',
        displayedField: 'cashPosDisplayed',
        rgbValue: '#F4B72A'
    },
    {
        fieldLabel: 'Walkway',
        field: 'walkway',
        displayedField: 'walkwayDisplayed',
        rgbValue: '#666666'
    }
];
