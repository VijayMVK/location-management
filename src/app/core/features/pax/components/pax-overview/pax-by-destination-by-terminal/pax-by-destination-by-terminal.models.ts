import { HelperService } from 'app/core/services/helper.service';
import { IPaxPeriodColumn } from 'app/shared/models/pax-table-period.model';
import { PaxNodeType } from './pax-by-destination-by-terminal-grid/paxTreeTable';

export interface PaxDataCompanyForDestinationTerminalDTO {
	id: number;
	code: string;
	name: string;
	periods: IPaxPeriodColumn[];
}

export interface PaxDataTerminalForDestinationTerminalDTO {
	terminalId: number;
	name: string;
	code: string;
	terminalPassengerType: string;
	locationId: number;
	globalCode: string;
	globalName: string;
	periods: IPaxPeriodColumn[];
}

export interface PaxDataDestinationCountryForDestinationTerminalDTO {
	id: number;
	codeISO: string;
	name: string;
	periods: IPaxPeriodColumn[];
}

export type PaxTreeTableDataType = PaxCompanyData | PaxOperationData | PaxTerminalData | PaxDestinationCountryData;

export class PaxTreeTableData<T> {
	periods: IPaxPeriodColumn[];
	nodeType: PaxNodeType;
	metadata: T;

	constructor(nodeType: PaxNodeType, periods: IPaxPeriodColumn[]) {
		this.nodeType = nodeType;
		this.periods = periods;
	}
}

export class PaxCompanyData extends PaxTreeTableData<PaxDataCompanyForDestinationTerminalDTO> {
	companyLabel: string;

	constructor(metadata: PaxDataCompanyForDestinationTerminalDTO) {
		super(PaxNodeType.COMPANY, metadata.periods);
		this.companyLabel = HelperService.prefixWithLabelOnEntity(metadata, ['code', 'name']);
		this.metadata = metadata;
	}
}

export class PaxOperationData extends PaxTreeTableData<PaxDataCompanyForDestinationTerminalDTO> {
	operationLabel: string;

	constructor(metadata: PaxDataCompanyForDestinationTerminalDTO) {
		super(PaxNodeType.OPERATION, metadata.periods);
		this.operationLabel = HelperService.prefixWithLabelOnEntity(metadata, ['code', 'name']);
		this.metadata = metadata;
	}
}

export class PaxTerminalData extends PaxTreeTableData<PaxDataTerminalForDestinationTerminalDTO> {
	terminalLabel: string;
	mainStoreLabel: string;
	passengerType: string;

	constructor(metadata: PaxDataTerminalForDestinationTerminalDTO) {
		super(PaxNodeType.TERMINAL, metadata.periods);

		this.terminalLabel = HelperService.prefixWithLabelOnEntity(metadata, ['code', 'name']);
		this.mainStoreLabel = HelperService.prefixWithLabelOnEntity(metadata, ['globalCode', 'globalName']);
		this.passengerType = metadata.terminalPassengerType;

		this.metadata = metadata;
	}
}

export class PaxDestinationCountryData extends PaxTreeTableData<PaxDataDestinationCountryForDestinationTerminalDTO> {
	destinationCountryLabel: string;

	constructor(metadata: PaxDataDestinationCountryForDestinationTerminalDTO) {
		super(PaxNodeType.DESTINATION_COUNTRY, metadata.periods);
		this.destinationCountryLabel = HelperService.prefixWithLabelOnEntity(metadata, ['codeISO', 'name']);
		this.metadata = metadata;
	}
}
