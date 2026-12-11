import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';

export const MONTHLY_GRANULARITY: IPaxData= {
    id: '1',
    value: 'MONTHLY',
    label: 'Monthly'
};

export const WEEKLY_GRANULARITY: IPaxData = {
    id: '2',
    value: 'WEEKLY',
    label: 'Weekly'
};

export const PAX_GRANULARITY_OPTIONS: IPaxData[] = [MONTHLY_GRANULARITY, WEEKLY_GRANULARITY];

export const MAX_MONTHS_RANGE = 23;
