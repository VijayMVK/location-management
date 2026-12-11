import { UntypedFormArray, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { IMandatoryByBusinessType } from './mandatory-by-business-type.model';
export type UntypedFormElement = UntypedFormControl | UntypedFormArray | UntypedFormGroup;

export type CompanyAddEditFormFieldOnChangeType =
    | 'onCountryChange'
    | 'onRegionChange'
    | 'onSubRegionChange'
    | 'onPhoneNumberUpdate';

export type LocationAddEditFormFieldOnChangeType =
    | 'onCompanyChange'
    | 'onLocationTypeChange'
    | 'onShopTypeChange'
    | 'onLocationStatusChange'
    | 'onPhoneNumberUpdate'
    | 'checkOpeningHourToBeLowerThanCloseHour';

export type BaseFormFieldOnChangeType =
    | 'onCountryChange'
    | 'onCompanyChange'
    | 'onOperationChange'
    | 'onBranchChange'
    | 'onLocationChange'
    | 'onSubRegionChange'
    | 'onFullHistoricalChange'
    | 'onDateChange'
    | 'onTransitLocationTypeChange'
    | 'onCityChange';

export type FormFieldOnChangeType =
    | CompanyAddEditFormFieldOnChangeType
    | LocationAddEditFormFieldOnChangeType
    | BaseFormFieldOnChangeType;

export interface IFormField {
    field?: string;
    readonlyField?: string;
    readonly?: string | boolean | { ROLE_PROCUREMENT: boolean; ROLE_MASTERDATA: boolean };
    labelToDisplay?: string;
    editableField?: string;
    loadedField?: string;
    proposedField?: string;
    proposedType?: string;
    isObject?: boolean;
    isArray?: boolean;
    isInteger?: boolean;
    isGreaterThanZero?: boolean;
    editable?: any;
    tooltip?: string;
    fieldLabel?: string;
    type?: string;
    editType?: string;
    placeholder?: string;
    pattern?: string;
    options?: string;
    labelComposition?: string[];
    onFocus?: string;
    onSelect?: string;
    readonly onChange?: FormFieldOnChangeType;
    onBlur?: string;
    displayOnCondition?: string;
    required?: boolean;
    maxLength?: number;
    moreThanEightDigits?: boolean;
    requestParams?: string;
    hideClearButton?: boolean;
    variableInputType?: boolean;
    editableForLocalRequester?: string[];
    editableForGlobalRequester?: string[];
    additionalActionWhenSubscribing?: string;
    displayedField?: string;
    focused?: boolean;
}

export class CompanyAddEditFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public isGrouped?: boolean,
        public options?: string,
        public autocompleteOptions?: string,
        public table?: string,
        public tableCols?: string,
        public contentTypeField?: string,
        public filenameField?: string,
        public fileValue?: string,
        public subFields?: CompanyAddEditFormField[],
        public displayColumns?: string[],
        public visibleFor?: string[],
        public editable?: string[],
        public mandatory?: boolean | string,
        public readonly onChange?: CompanyAddEditFormFieldOnChangeType,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormElement,
        public validators?: any[],
        public groupValidators?: any[],
        public saveType?: string,
        public parentField?: string,
        public alwaysDisabled?: boolean,
        public variableInputType?: boolean,
        public valueHasChanged?: boolean,
        public editableInFinalStatus?: boolean | string,
        public fieldContainer?: string,
        public defaultValue?: any,
        public tooltip?: string
    ) { }

}

export class LocationAddEditFormField implements IFormField {
    updateOnBlur?: boolean;

    constructor(
        public field?: string,
        public label?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public isGrouped?: boolean,
        public options?: string,
        public autocompleteOptions?: string,
        public table?: string,
        public tableCols?: string,
        public contentTypeField?: string,
        public filenameField?: string,
        public fileValue?: string,
        public subFields?: LocationAddEditFormField[],
        public displayColumns?: string[],
        public visibleFor?: string[],
        public visibleIf?: string,
        public mandatory?: boolean | string,
        public readonly onChange?: LocationAddEditFormFieldOnChangeType,
        public onSearch?: string,
        public onBlur?: 'onAutocompleteBlur',
        public formControl?: UntypedFormElement,
        public validators?: any[],
        public groupValidators?: any[],
        public saveType?: string,
        public parentField?: string | string[],
        public alwaysDisabled?: boolean,
        public variableInputType?: boolean,
        public fieldContainer?: string,
        public onScrollToEnd?: string,
        public dateFilterMethod?: string,
        public hasHistory?: boolean,
        public defaultValue?: any,
        public tooltip?: string,
        public hasBEFiltering?: boolean,
        public hasStringOptions?: boolean,
        public bindValue?: string,
        public readonly?: boolean,
        public valueMustBeUppercase?: boolean,
        public onFocus?: string,
        public prefix?: string,
        public prefixTooltip?: string,
        public suffix?: string,
        public suffixTooltip?: string,
        public hint?: string,
        public inputTooltip?: string,
        public maxSizeTypeLimit?: number,
        public mandatoryByBusinessType?: IMandatoryByBusinessType[],
        public alwaysHidden?: boolean,
        public extendedTooltip?: boolean,
        public preventNegativeValue?: boolean,
        public numberOfDigits?: number,
        public hasRecommendation?: boolean,
        public warning?: string,
        public adjacentField?: string
    ) { }
}

export class ILocationSizeRightPanelField implements IFormField {
    constructor(
        public field?: string,
        public fieldLabel?: string,
        public rgbValue?: string,
        public displayedField?: string,
        public reasonField?: string,
        public focused?: boolean,
        public onFocus?: string,
        public onBlur?: string,
        public hasStringOptions?: boolean
    ) { }
}

/**
 * Unified base class for form fields that consolidates common properties
 * from CountryFormField, CityFormField, TransitLocationFormField, 
 * OperationFormField, BranchFormField, BackOfficeFormField, and ReportConfigurationFormField
 */
export class BaseFormField implements IFormField {
    constructor(
        // Core field properties
        public field?: string,
        public label?: string,
        public bindValue?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public saveType?: string,
        public options?: string,
        public mandatory?: boolean | string,

        // Event handlers
        public readonly onChange?: BaseFormFieldOnChangeType,
        public onSearch?: string,
        public onBlur?: string,
        public onFocus?: string,
        public onSelectAll?: string,
        public onPushToFormArray?: string,

        // Form control
        public formControl?: UntypedFormElement,
        public validators?: any[],
        public groupValidators?: any[],

        // Display & behavior
        public defaultValue?: any,
        public tooltip?: string,
        public disabledIfEntityExistent?: boolean,
        public initiallyDisabled?: boolean,
        public alwaysDisabled?: boolean,
        public readonly?: boolean,

        // Nested fields
        public parentField?: string | string[],
        public subFields?: BaseFormField[],

        // Multi-select related
        public multipleInputName?: string,
        public allOptionsSelected?: string,
        public allOptionSelected?: string,
        public isOptionSelected?: string,
        public optionSelected?: string,

        // Labels
        public simpleLabel?: string,
        public inputLabel?: string,

        // Date & validation
        public dateFilterMethod?: string,
        public minField?: string,
        public maxField?: string,
        public maxLength?: number
    ) { }
}

export class CountryFormField extends BaseFormField {
    public override onBlur?: 'onAutocompleteBlur' | 'onIsoBlur';
}
export class CityFormField extends BaseFormField { }
export class TransitLocationFormField extends BaseFormField {
    public override onBlur?: 'onAutocompleteBlur' | 'onNameBlur';
}
export class OperationFormField extends BaseFormField {
    public override onBlur?: 'onAutocompleteBlur' | 'onMultipleInputClear';
}
export class BranchFormField extends BaseFormField {
    declare public subFields?: BranchFormField[];
    declare public parentField?: string;
}
export class BackOfficeFormField extends BaseFormField {
    declare public subFields?: BackOfficeFormField[];
    declare public parentField?: string;
}

export type ReportConfigurationFormControlName = 'allLocations' | 'sub region' | 'countries' | 'companies' | 'operations' | 'fullHistorical' | 'startDate' | 'endDate';
export type ReportConfigurationFormFieldType = 'allLocations' | 'subRegion' | 'country' | 'company' | 'operation' | 'fullHistorical' | 'startDate' | 'endDate';
export type ReportConfigurationFormFieldOptions = 'subRegions' | 'countries' | 'companies' | 'operations';

export class ReportConfigurationFormField extends BaseFormField {
    override formControlName: ReportConfigurationFormControlName;
    override field: ReportConfigurationFormFieldType;
    override options?: ReportConfigurationFormFieldOptions;
    public override formControl?: any;
}