export const REQUEST_STATUS = {
    NEW: 'NEW',
    DRAFT: 'DRAFT',
    NEW_PENDING_APPROVAL: 'NEW_PENDING_APPROVAL',
    CHANGE_PENDING_APPROVAL: 'CHANGE_PENDING_APPROVAL',
    SUBMITTED: 'SUBMITTED',
    REJECTED: 'REJECTED',
    RETURNED: 'RETURNED'
};

export const ACTIVE_STATUS = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE'
};

export const SHOP_COMPLETE_STATUS = {
    COMPLETE: 'Complete',
    INCOMPLETE: 'Incomplete'
};

export const LOCATION_ACTIONS = {
    SAVE_AS_DRAFT: 'SAVE_AS_DRAFT',
    SAVE_PENDING_APPROVAL: 'SAVE_PENDING_APPROVAL',
    SAVE_SUBMITTED: 'SAVE_SUBMITTED',
    RETURN: 'RETURN',
    REJECT: 'REJECT'
};

export const NOT_APPLICABLE = 'Not Applicable';


export const DUFRY_GROUP = 'Dufry';

export const GLOBAL_NAME_PREFIX_DEFAULT_VALUE = 'IATA';

export const GLOBAL_NAME_SUFFIX_DEFAULT_VALUE = 'Local Site code/SAP Site code';

export const GLOBAL_NAME_PREFIX_TOOLTIP = 'This field will be automatically filled after completing the IATA Code below.';

export const GLOBAL_NAME_SUFFIX_TOOLTIP = 'This field will be automatically filled after completing the Local Site code/SAP Site code below (for North America only Local Site code is currently used).';

export const GATE_TOOLTIP = 'The Gate number in the Transit Location where the location is present (if available). Example: Gate B1 or Gates B1-B10.';

export const GLOBAL_NAME_CONCATENATION_MAX_SIZE = 40;

export const KEYS_ALLOWED_OVER_MAX_LIMIT = ['Backspace', 'ArrowRight', 'ArrowLeft', 'Home', 'End'];

export const EMAIL_PATTERN = /.{1,64}@(\w{1,63}|\w{1,126}\.\w{1,63})\.\w{2,63}$/;

export const NEW_LOCATION_TOOLTIP = 'New Location';

export const NEW_LOCATION_NO_COMPANIES_TOOLTIP = 'No companies assigned to your user';