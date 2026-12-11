import { Injectable } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { ITableRow } from 'app/shared/models/generic-table-row.model';

@Injectable()
export class SelectionService {

  private _allSelectedOnPage: boolean;
  private _selectedIds: number[] = [];

  constructor() { }

  get allSelectedOnPage() {
    return this._allSelectedOnPage;
  }

  set allSelectedOnPage(value: boolean) {
    this._allSelectedOnPage = value;
  }

  get selectedIds() {
    return this._selectedIds;
  }

  set selectedIds(selectedIds: number[]) {
    this._selectedIds = selectedIds;
  }

  selectItem(event: MatCheckboxChange, id: number, tableRows: ITableRow[], specificId?: string): void {
    const index = this.selectedIds.indexOf(id);

    if (index === -1 && event.checked) {
      this.selectedIds = this.selectedIds.concat(id);
    } else if (index !== -1 && !event.checked) {
      this.selectedIds = this.selectedIds.filter((el, i) => i !== index);
    }
    this.allSelectedOnPage = this.allOnPageAreSelected(tableRows, specificId);
  }

  selectAllOnPage(event: MatCheckboxChange, tableRows: ITableRow[], specificId?: string): void {
    this.allSelectedOnPage = event?.checked;
    if (event?.checked) {
      const selectedIdsSet = new Set(this.selectedIds);
      const idsToAdd = tableRows?.map(item => specificId? item[specificId] : item.id)?.filter(id => !selectedIdsSet.has(id));
      this.selectedIds = this.selectedIds.concat(idsToAdd);
    } else {
      const idsToRemove = tableRows?.map(row => specificId? row[specificId] : row?.id);
      const idsToRemoveSet = new Set(idsToRemove);
      this.selectedIds = this.selectedIds?.filter(id => !idsToRemoveSet.has(id));
    }
  }

  checkAllSelectedOnPage(tableRows: ITableRow[], specificId?: string) {
    this.allSelectedOnPage = this.allOnPageAreSelected(tableRows, specificId);
  }

  clearSelections(): void {
    this.selectedIds = [];
    this.allSelectedOnPage = false;
  }

  private allOnPageAreSelected(tableRows: ITableRow[], specificId?: string): boolean {
    if (!this.selectedIds?.length || !tableRows?.length) {
      return false;
    }
    return tableRows?.every(item => this.selectedIds?.includes(specificId? item[specificId] : item?.id));
  }
}
