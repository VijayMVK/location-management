export const BINARY_OPTIONS: any = [{ id: '1', value: true, label: 'Yes' }, { id: '2', value: false, label: 'No' }];

export const IS_24_HOURS_YES_VALUE = 'Yes' as const;
export const IS_24_HOURS_NO_VALUE = 'No' as const;
export const AIRPORT_OPERATING_HOURS_VALUE = 'Airport Operating hours' as const;
export const AIRPORT_OPERATING_HOURS_LABEL = 'Airport Operating hours' as const;
export type Is24HoursValue =
    | typeof IS_24_HOURS_YES_VALUE
    | typeof IS_24_HOURS_NO_VALUE
    | typeof AIRPORT_OPERATING_HOURS_VALUE;

export const IS_24_HOURS_OPTIONS: any = [
    { id: '1', value: IS_24_HOURS_YES_VALUE, label: 'Yes' },
    { id: '2', value: IS_24_HOURS_NO_VALUE, label: 'No' },
    { id: '3', value: AIRPORT_OPERATING_HOURS_VALUE, label: AIRPORT_OPERATING_HOURS_LABEL }
];

export function isScheduleDisabledByIs24Hours(value: unknown): boolean {
    return (
        value === IS_24_HOURS_YES_VALUE ||
        value === AIRPORT_OPERATING_HOURS_VALUE ||
        value === AIRPORT_OPERATING_HOURS_LABEL
    );
}

export const INCLUDED_IN_PAX_OPTIONS: any = [
    { id: '1', value: true, label: 'Yes' },
    { id: '2', value: false, label: 'No' },
    { id: '3', value: null, label: 'No selection' }
];

export enum CONFIRMATION_OPTIONS {
    YES = 'Yes',
    OK = 'OK',
    NO = 'No'
}