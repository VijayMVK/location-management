import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';

export const PAX_DATA_SELECTION: IPaxData = {
    id: 1,
    value: 'paxDataSelection',
    label: 'PAX Data Selection'
};

export const QUARTER_VALIDATION: IPaxData = {
    id: 2,
    value: 'quarterValidation',
    label: 'Data Upload Confirmation'
};

export const PAX_UPLOAD_VALIDATION: IPaxData = {
    id: 3,
    value: 'dataUploadValidation',
    label: 'Data Upload Validation'
};

export const PAX_QUARTER_VALIDATION_TITLE = 'Have you uploaded the full PAX data for the previous months?';
export const PAX_QUARTER_VALIDATION_TOOLTIP = 'Full PAX is considered full data, Actuals and/or Estimated data for the selected period';
export const PAX_QUARTER_VALIDATION_NO_TOOLTIP = `The selected month is already marked as full PAX Data uploaded.
Please contact the BI Supervisor for any changes needed.`