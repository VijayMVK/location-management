import { LocationFormSection } from 'app/shared/models/form-section.model';
import { IWorkingDay } from 'app/shared/models/working-days.model';
import { LOCATION_GENERAL_INFORMATION_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-general-information-section';
import { LOCATION_OPERATIONAL_DETAILS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-operational-details-section';
import { LOCATION_DETAILS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-details-section';
import { LOCATION_CHARACTERISTICS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-characteristics-section';
import { LOCATION_SCHEDULE_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-schedule-section';
import { LOCATION_REPORTING_ATTRIBUTES_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-reporting-attributes-section';
import { LOCATION_RELATIONS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-relations-section';

export const WORKING_DAYS_COLS = [
    {
        label: 'Day',
        field: 'workingDay',
        formControlName: 'workingDay',
        inputType: 'label'
    },
    {
        label: 'Open',
        field: 'open',
        formControlName: 'open',
        inputType: 'checkbox'
    },
    {
        label: 'Opening Hours',
        field: 'openingHour',
        formControlName: 'openingHour',
        inputType: 'time',
        onChange: 'checkOpeningHourToBeLowerThanCloseHour'
    },
    {
        label: 'Closing Hours',
        field: 'closingHour',
        formControlName: 'closingHour',
        subLabel: 'To',
        inputType: 'time',
        onChange: 'checkOpeningHourToBeLowerThanCloseHour'
    },
    {
        label: 'Next Day',
        field: 'nextDay',
        formControlName: 'nextDay',
        inputType: 'icon'
    }
];

export const MONDAY = {
    id: 1,
    open: false,
    workingDay: 'Monday',
    openingHour: '08:00',
    closingHour: '20:00'
};

export const TUESDAY = {
    id: 2,
    open: false,
    workingDay: 'Tuesday',
    openingHour: '08:00',
    closingHour: '20:00'
};
const WEDNESDAY = {
    id: 3,
    open: false,
    workingDay: 'Wednesday',
    openingHour: '08:00',
    closingHour: '20:00'
};
const THURSDAY = {
    id: 4,
    open: false,
    workingDay: 'Thursday',
    openingHour: '08:00',
    closingHour: '20:00'
};
const FRIDAY = {
    id: 5,
    open: false,
    workingDay: 'Friday',
    openingHour: '08:00',
    closingHour: '20:00'
};
const SATURDAY = {
    id: 6,
    open: false,
    workingDay: 'Saturday',
    openingHour: '08:00',
    closingHour: '20:00'
};
const SUNDAY = {
    id: 7,
    open: false,
    workingDay: 'Sunday',
    openingHour: '08:00',
    closingHour: '20:00'
};

export const WORKING_DAYS_DEFAULT_VALUES: IWorkingDay[] = [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY];

export const ALL_OPEN_DAYS: IWorkingDay = {
    open: false,
    workingDay: '',
    openingHour: '',
    closingHour: '',
    nextDay: false
};

export const GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP = ['company', 'country'];
export const GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP = ['company', 'country', 'branch', 'backOffice'];

export const MANDATORY_CORE_FIELDS_TO_SAVE_AS_DRAFT = ['globalName', 'company', 'localStoreName', 'financialShopType', 'group', 'businessType', 'businessTypeLvl2', 'hybridFlag', 'hybridType'];
export const TBC = 'TBC';
export const TBC0 = 'TBC0';

// 110
export const LOCATION_MANAGEMENT_ADD_EDIT_FORM_SECTIONS: LocationFormSection[] = [
    LOCATION_GENERAL_INFORMATION_SECTION, // 30
    LOCATION_OPERATIONAL_DETAILS_SECTION, // 21
    LOCATION_DETAILS_SECTION, // 17
    LOCATION_CHARACTERISTICS_SECTION, // 11
    LOCATION_SCHEDULE_SECTION, // 8
    LOCATION_REPORTING_ATTRIBUTES_SECTION, // 19
    LOCATION_RELATIONS_SECTION, // 4
];
