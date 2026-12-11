import { IPaxByDestinationByTerminalGridColumn } from '../../../../models/pax-by-destination-by-terminal-column.model';

export const PAX_DESTINATION_BY_TERMINAL_FROZEN_COLUMNS: IPaxByDestinationByTerminalGridColumn[] = [
	{
		header: 'Company',
		field: 'companyLabel',
		type: 'string',
		columnSize: 180,
		sortable: true,
		sortField: 'companyLabel',
		isExpandable: true,
		frozen: true,
	},
	{
		header: 'Operation',
		field: 'operationLabel',
		type: 'string',
		sortable: true,
		sortField: 'operationLabel',
		columnSize: 180,
		isExpandable: true,
		frozen: true,
	},
	{
		header: 'Terminal',
		field: 'terminalLabel',
		type: 'string',
		sortable: true,
		sortField: 'terminalLabel',
		columnSize: 180,
		isExpandable: true,
		frozen: true,
	},
	{
		header: 'Terminal Passenger Type',
		field: 'passengerType',
		type: 'string',
		sortable: true,
		sortField: 'passengerType',
		columnSize: 140,
		frozen: true,
	},
	{
		header: 'Main Store',
		field: 'mainStoreLabel',
		type: 'string',
		sortable: true,
		sortField: 'mainStoreLabel',
		columnSize: 170,
		frozen: true,
	},
	{
		header: 'Destination Country',
		field: 'destinationCountryLabel',
		type: 'string',
		sortable: true,
		sortField: 'destinationCountryLabel',
		columnSize: 150,
		frozen: true,
	},
];

export const PAX_DESTINATION_BY_TERMINAL_MONTH_COLUMN: IPaxByDestinationByTerminalGridColumn = {
	field: 'value',
	type: 'paxValue',
	columnSize: 115,
};
