import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';

export const PAX_BY_TERMINAL: IPaxData = {
  id: 0,
  value: 'TERMINAL_STORE',
  label: 'By Terminal/Store',
};

export const PAX_BY_DESTINATION: IPaxData = {
  id: 1,
  value: 'DESTINATION',
  label: 'By Destination',
};

export const PAX_BY_DESTINATION_BY_TERMINAL: IPaxData = {
  id: 2,
  value: 'DESTINATION_BY_TERMINAL',
  label: 'By Destination By Terminal',
};

export const PAX_DATA_TYPE_OPTIONS: IPaxData[] = [PAX_BY_TERMINAL, PAX_BY_DESTINATION, PAX_BY_DESTINATION_BY_TERMINAL];
