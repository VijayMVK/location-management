export interface IGridColumn {
    field?: string;
    fieldConcat?: string;
    type?: string;
    header?: string;
    twoColumnsHeader?: string;
    variableCriteriaParams?: boolean;
    filterField?: string;
    filterType?: string;
    filterOptions?: string;
    sortField?: string;
    subField?: IGridColumn[];
    sortable?: boolean;
    reorderable?: boolean;
    resizable?: boolean;
    labelToDisplay?: string;
    labelComposition?: string[];
    filterMatchMode?: string;
    editType?: string;
    suffix?: string;
    roles?: string[];
    categories?: string[];
    columnSize?: number;
    columnSizeProcurement?: number;
    columnSizeMasterdata?: number;
    columnSizeInvoice?: number;
    tooltipMessage?: string;
    tooltip?: boolean;
    isObject?: boolean;
    disabledFilter?: boolean;
    editable?: boolean;
    isInteger?: boolean;
    isGreaterThanZero?: boolean;
    hidden?: boolean;
    maxLength?: number;
    moreThanEightDigits?: boolean;
    skuType?: string[];
    displayOnlyForRoles?: string[];
    displayOnlyForTabs?: string[];
    icon?: string;
    iconClass?: string;
    visibleIf?: string[];
    isExpandable?: boolean;
    styleClass?: string;
    colspan?: number;
    rowspan?: number;
    shouldBeTitleCase?: boolean;
    shouldBeUnitConvertible?: boolean;
    userType?: string;
    alwaysVisible?: boolean;
    showUnderscore?: boolean;
    frozen?: boolean;
    showHighlight?: boolean;
    hiddenFor?: string[];
    titlecase?: boolean;
}
export class GridColumn implements IGridColumn {
    constructor(
        public field?: string,
        public type?: string,
        public header?: string,
        public twoColumnsHeader?: string,
        public filterField?: string,
        public filterType?: string,
        public filterOptions?: string,
        public sortField?: string,
        public subField?: IGridColumn[],
        public labelToDisplay?: string,
        public labelComposition?: string[],
        public filterMatchMode?: string,
        public editType?: string,
        public suffix?: string,
        public roles?: string[],
        public categories?: string[],
        public columnSize?: number,
        public columnSizeProcurement?: number,
        public columnSizeMasterdata?: number,
        public columnSizeInvoice?: number,
        public tooltipMessage?: string,
        public tooltip?: boolean,
        public isObject?: boolean,
        public disabledFilter?: boolean,
        public editable?: boolean,
        public isInteger?: boolean,
        public isGreaterThanZero?: boolean,
        public maxLength?: number,
        public moreThanEightDigits?: boolean,
        public displayOnlyForRoles?: string[],
        public displayOnlyForTabs?: string[],
        public icon?: string,
        public iconClass?: string,
        public visibleIf?: string[],
        public isExpandable?: boolean,
        public styleClass?: string,
        public colspan?: number,
        public rowspan?: number,
        public shouldBeTitleCase?: boolean,
        public userType?: string
    ) {}
}
