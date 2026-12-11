import { TreeNode } from 'primeng/api';
import {
	PaxDestinationCountryData,
	PaxTreeTableDataType
} from '../pax-by-destination-by-terminal.models';
import { CommonTreeTable } from './commonTreeTable';

export enum PaxNodeType {
	COMPANY = 'company',
	OPERATION = 'operation',
	TERMINAL = 'terminal',
	DESTINATION_COUNTRY = 'destinationCountry',
}

export class PaxTreeTable extends CommonTreeTable {
	private id = 0;

	override reset(): void {
		super.reset();
		this.id = 0;
	}

	mapToTreeNodes(data: PaxTreeTableDataType[]): TreeNode[] {
		return data.map(it => ({
			data: {
				rowId: this.createRowId(),
				id: this.id++,
				hasPeriodValue: this.hasValueOnAtLeastOnePeriod(it.periods),
				...it,
			},
			leaf: false,
			expanded: false,
		}));
	}

	mapDestinationCountriesToTreeNodes(data: PaxDestinationCountryData[]): TreeNode[] {
		return data.map(it => ({
			data: {
				rowId: this.createRowId(),
				hasPeriodValue: this.hasValueOnAtLeastOnePeriod(it.periods),
				...it,
				id: this.id++,
			},
			leaf: true,
		}));
	}

	override rowTrackById(
		index: number,
		item: { node: TreeNode<PaxTreeTableDataType & { rowId?: string }> },
	): any {
		return item?.node?.data?.rowId ?? index;
	}

	private createRowId(): string {
		if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
			return crypto.randomUUID();
		}

		return `row-${Date.now()}-${Math.random().toString(16).slice(2)}`;
	}
}
