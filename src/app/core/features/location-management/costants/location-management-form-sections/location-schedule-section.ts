import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationFormSection } from 'app/shared/models/form-section.model';

export const LOCATION_SCHEDULE_SECTION_NAME = 'Location Schedule';

export const LOCATION_STATUS_FIELD = 'locationStatus' as const;

export type LocationScheduleSectionField =
	| typeof LOCATION_STATUS_FIELD
	| 'locationStatusReason'
	| 'openingDate'
	| 'closingDate'
	| 'reopeningDate'
	| 'temporaryClosingDate'
	| 'is24HoursValue'
	| 'workingDays';

export class LocationScheduleAddEditFormField extends LocationAddEditFormField {
    override field: LocationScheduleSectionField;
    override formControlName: LocationScheduleSectionField;
}

class LocationScheduleFormSection extends LocationFormSection {
    override fields: LocationScheduleAddEditFormField[];
}

export const LOCATION_SCHEDULE_SECTION: LocationScheduleFormSection = {
    name: LOCATION_SCHEDULE_SECTION_NAME,
    fields: [
        {
            label: 'Location Status',
            field: LOCATION_STATUS_FIELD,
            formControlName: LOCATION_STATUS_FIELD,
            inputType: 'autocomplete',
            labelToDisplay: 'label',
            options: 'locationStatuses',
            onChange: 'onLocationStatusChange',
            onSearch: 'onLocationStatusSearch',
            hasBEFiltering: true,
            hasStringOptions: false,
            hasHistory: true,
            tooltip: 'Wether the location is opened, closed or temporary closed.'
        },
        {
            label: 'Status Change Reason',
            field: 'locationStatusReason',
            formControlName: 'locationStatusReason',
            inputType: 'autocomplete',
            options: 'locationStatusReasons',
            onSearch: 'onStatusChangeReasonSearch',
            mandatory: true,
            hasBEFiltering: true,
            visibleIf: 'isStatusChangeReasonVisible',
            hasStringOptions: true,
            hasHistory: true,
            tooltip: 'Please select a reason for status change'
        },
        {
            label: 'Opening Date',
            field: 'openingDate',
            formControlName: 'openingDate',
            inputType: 'date',
            dateFilterMethod: 'openingDateFilter',
            hasHistory: true,
            tooltip: 'The date since the location has been opened.'
        },
        {
            label: 'Closing Date',
            field: 'closingDate',
            formControlName: 'closingDate',
            inputType: 'date',
            validators: ['closingDateConditionalRequired'],
            dateFilterMethod: 'closingDateFilter',
            mandatory: 'isClosingDateMandatory',
            hasHistory: true,
            tooltip: 'The location\'s last working day.'
        },
        {
            label: 'Reopening Date',
            field: 'reopeningDate',
            formControlName: 'reopeningDate',
            inputType: 'date',
            mandatory: 'isReopeningDateMandatory',
            validators: ['reopeningDateConditionalRequired'],
            visibleIf: 'isReopeningDateVisible',
            hasHistory: true,
            tooltip: 'The date when a closed location reopens.'
        },
        {
            label: 'Temporary Closing Date',
            field: 'temporaryClosingDate',
            formControlName: 'temporaryClosingDate',
            inputType: 'date',
            hasHistory: true,
            visibleIf: 'isTemporaryClosingDateVisible',
            tooltip: 'The date since an opened location becomes temporary closed.'
        },
        {
            label: 'Is 24/7',
            field: 'is24HoursValue',
            labelToDisplay: 'label',
            formControlName: 'is24HoursValue',
            inputType: 'radio',
            options: 'is24HoursRadioOptions',
            defaultValue: 'No',
            tooltip: 'Wether or not the location is opened 24/7.'
        },
        {
            label: 'Working Days',
            field: 'workingDays',
            formControlName: 'workingDays',
            inputType: 'workingDaysTable',
            table: 'workingDaysTable',
            tableCols: 'WORKING_DAYS_COLS',
            hasHistory: true,
            tooltip: 'The location\'s weekly schedule.'
        }
    ],
    errorFields: [
    LOCATION_STATUS_FIELD,
    'locationStatusReason',
    'is24HoursValue',
    'workingDays',
    'reopeningDate',
    'temporaryClosingDate',
    'openingDate',
    'closingDate'
    ]
};