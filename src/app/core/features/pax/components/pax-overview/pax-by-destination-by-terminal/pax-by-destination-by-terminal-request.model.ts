export interface IPaxByDestinationByTerminalCompaniesRequest {
	subregionIds: number[];
	countryIds: number[];
	companyIds: number[];
	period: string[];
	isMonthly: boolean;
}

export interface IPaxByDestinationByTerminalOperationsRequest {
	subregionId: number;
	countryId: number;
	companyId: number;
	period: string[];
	isMonthly: boolean;
}

export interface IPaxByDestinationByTerminalTerminalsRequest {
	subregionId: number;
	countryId: number;
	companyId: number;
	operationId: number;
	period: string[];
	isMonthly: boolean;
}

export interface IPaxByDestinationByTerminalDestinationCountriesRequest {
	subregionId: number;
	countryId: number;
	companyId: number;
	operationId: number;
	terminalId: number;
	terminalPassengerType: string;
	locationId: number;
	period: string[];
	isMonthly: boolean;
}
