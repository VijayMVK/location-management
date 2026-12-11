import { signal } from '@angular/core';
import { TreeNode } from 'primeng/api';
type ExpandHandler = (event: { node: TreeNode }, expandAll?: boolean) => void;

export class CommonTreeTable {
	readonly tableRows = signal<TreeNode[]>([]);
	readonly selectedNode = signal<TreeNode | TreeNode[] | null>(null);
	readonly hideZeros = signal(false);

	private expandHandler: ExpandHandler = () => {
		return;
	};

	setExpandHandler(handler: ExpandHandler): void {
		this.expandHandler = handler;
	}

	reset(): void {
		this.tableRows.set([]);
		this.selectedNode.set(null);
		this.hideZeros.set(false);
	}

	setTableRows(rows: TreeNode[]): void {
		this.tableRows.set(rows);
	}

	refreshRows(): void {
		this.tableRows.update(rows => [...rows]);
	}

	startMainExpansion(): void {
		for (const row of this.tableRows()) {
			this.expandAll(row);
		}
	}

	expandAll(row: TreeNode): void {
		if (row.leaf) {
			return;
		}
		this.expandHandler({ node: row }, true);
		row.expanded = true;
	}

	expandAllChildren(node: TreeNode, expandAll: boolean): void {
		if (!expandAll || !node.children) {
			return;
		}

		for (const child of node.children) {
			child.parent = node;
			this.expandAll(child);
		}
	}

	collapseAll(): void {
		for (const row of this.tableRows()) {
			row.expanded = false;
		}
		this.refreshRows();
	}

	getNodeData(node: TreeNode, key: string): any {
		let currentNode: TreeNode = node;
		while (currentNode) {
			if (currentNode.data?.[key]) {
				return currentNode.data[key];
			}
			currentNode = currentNode.parent;
		}
		return null;
	}

	protected hasValueOnAtLeastOnePeriod(periods: any[] | undefined): boolean {
		return periods?.some(period => !!period.value) || false;
	}

	toggleZeros(): void {
		this.hideZeros.update(value => !value);
	}

	rowTrackById(index: number, item: any) {
		if (item.node.data.id !== undefined && item.node.data.id !== null) {
			return item.node.data.id;
		}
		return index;
	}
}
