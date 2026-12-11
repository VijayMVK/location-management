import { ChangeDetectorRef, Injectable, ViewRef, inject } from '@angular/core';
import {ILookup} from 'app/shared/models/lookup.model';
import {Table} from 'primeng/table';
import {TreeTable} from 'primeng/treetable';
import {IOptionGroup} from 'app/shared/models/option-group.model';
import {MatSnackBar} from '@angular/material/snack-bar';
import {SnackbarService} from './snackbar.service';
import { SnackbarMessagesComponent } from '../components/snackbar/snackbar.component';

@Injectable({
  providedIn: 'root'
})
export class HelperService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly snackBarService = inject(SnackbarService);


  addLabelToElements(array: any[], properties: string[], optionalProperty = '') {
    return array.map(e => ({
      ...e,
      label: this.setLabelOnEntity(e, properties, optionalProperty)
    }));
  }

  addTwoLabelsToElements(array: any[], firstProperties: string[], secondProperties: string[]) {
    return array.map(e => ({
      ...e,
      label: `${this.setLabelOnEntity(e, firstProperties)} / ${this.setLabelOnEntity(e, secondProperties)}`
    }));
  }

  addLabelAndSortByCode(array: any[], properties: string[], optionalProperty = ''): any[] {
    return (
      array
        .map(e => ({
          ...e,
          label: this.setLabelOnEntity(e, properties, optionalProperty)
        }))
        // sort strings
        .sort((a, b) => (a.code > b.code ? 1 : -1))
        // sort numbers
        .sort((a, b) => Number(a.code) - Number(b.code))
    );
  }

  sortByLabel(array: any[]): any[] {
    if (array.some(el => !el.label)) {
      return;
    }
    return array.sort((a, b) => (a.label > b.label ? 1 : -1));
  }

  setLabelOnEntity(entity?: any, properties?: string[], optionalProperty = ''): string {
    return HelperService.prefixWithLabelOnEntity(entity, properties, optionalProperty);
  }

  static prefixWithLabelOnEntity(entity?: any, properties?: string[], optionalProperty = ''): string {
    const label = entity
      ? properties
        ?.map(prop => entity[prop])
        ?.filter(val => !!val)
        ?.join(' - ')
      : '';
    return optionalProperty && entity?.hasOwnProperty(optionalProperty) ? `${label} (${entity[optionalProperty]})` : label;
  }

  createGroupsWithOptions(array: any[], groupingCriteria: string): IOptionGroup[] {
    const groupedOptions: IOptionGroup[] = [];
    for (const value of array) {
      const groupLetter = value[groupingCriteria].charAt(0).toUpperCase();
      const group = groupedOptions.find(gr => gr.groupLetter === groupLetter);

      if (group) {
        group.options.push(value);
      } else {
        groupedOptions.push({
          groupLetter,
          options: [value]
        });
      }
    }
    return groupedOptions;
  }

  sort(predicate?: string, reverse?: number, defaultPredicate?: string): string[] {
    if (defaultPredicate === 'VMM' && !predicate) {
      return;
    }
    if (!defaultPredicate) {
      defaultPredicate = 'id';
    }
    if (!predicate) {
      predicate = defaultPredicate;
    }
    if (!reverse) {
      reverse = 1;
    }
    const result = [predicate + ',' + (reverse === -1 ? 'desc' : 'asc')];
    if (!!predicate.split('.')[1] && predicate.split('.')[1] === 'firstName') {
      result.push(`${predicate.split('.')[0]}.lastName,${reverse === -1 ? 'desc' : 'asc'}`);
    }
    if (predicate !== defaultPredicate && defaultPredicate !== 'VMM') {
      result.push(defaultPredicate);
    }
    return result;
  }

  initializeExpandedTabs(panels: number): boolean[] {
    return new Array(panels).fill(true);
  }

  togglePanels(value: boolean, tabs: boolean[]): void {
    for (let i = 0; i < tabs.length; i++) {
      tabs[i] = value;
    }
  }

  treeTableHasVerticalScrollbar(grid?: TreeTable): string {
    if (!grid?.el) {
      return '';
    }

    const tableBody = grid.el.nativeElement?.children[0]?.children[0]?.children[0]?.children[1];

    if (!tableBody) {
      return '';
    }

    return tableBody.scrollHeight > Number.parseInt(grid.scrollHeight.replace('px', '').trim(), 10) ? 'has-vertical-scrollbar-tree-table' : '';
  }

  gridHasVerticalScrollbar(grid: Table | TreeTable, pTable?: boolean): boolean {
    if (grid?.el) {
      const tableBody = grid.el.nativeElement.getElementsByClassName('p-datatable-scrollable-body-table')[0];
      if (!tableBody) {
        return;
      }
      return tableBody.clientHeight > Number.parseInt(grid.scrollHeight.replace('px', '').trim(), 10);
    }
  }

  gridHasHorizontalScrollbar(grid: Table | TreeTable): boolean {
    const unfrozenView = grid.el.nativeElement.getElementsByClassName('p-datatable-unfrozen-view')[0];

    if (!unfrozenView) {
      return;
    }

    const scrollableBody = unfrozenView.getElementsByClassName('p-datatable-scrollable-body')[0];

    if (!scrollableBody) {
      return;
    }
    return scrollableBody.scrollWidth > scrollableBody.clientWidth;
  }

  treeTableHasHorizontalScrollbar(grid: Table | TreeTable): boolean {
    const unfrozenView = grid.el.nativeElement.getElementsByClassName('p-treetable-unfrozen-view')[0];

    if (!unfrozenView) {
      return;
    }

    const scrollableBody = unfrozenView.getElementsByClassName('p-treetable-scrollable-body')[0];

    if (!scrollableBody) {
      return;
    }
    return scrollableBody.scrollWidth > scrollableBody.clientWidth;
  }

  preventTypingInvalidCharacters(field: any, event: KeyboardEvent): void {
    HelperService.preventTypingInvalidCharacters(field, event);
  }

  static preventTypingInvalidCharacters(field: any, event: KeyboardEvent): void {
    const isBackspace = event?.key === 'Backspace' || event?.code === 'Backspace';
    if (field.editType === 'number' && event.target['value'].length === 21 && !isBackspace) {
      event.preventDefault();
    }
    if (
      field.editableProposedField === 'testerVanProposed' ||
      field.field === 'vendorArticleNumberProposed' ||
      field.field === 'commissionCode'
    ) {
      // form field or table field
      if ('%&\'()*,"'.includes(event.key)) {
        event.preventDefault();
        return;
      }
    }
  }

  detectChanges(changeDetectorRef: ChangeDetectorRef): void {
    if (changeDetectorRef && !(changeDetectorRef as ViewRef).destroyed) {
      changeDetectorRef.detectChanges();
    }
  }

  triggerSnackBar(errorMessage: string, noOfSecs: number, type?: string, panelClass?: string): void {
    this.snackBarService.setMessages([errorMessage]);
    this.snackBar.openFromComponent(SnackbarMessagesComponent, {
      duration: noOfSecs * 1000,
      panelClass,
      data: {
        type
      }
    });
  }

  fieldHasValue(field: any, form: any): boolean {
    return !!form.get(field.formControlName) && form.get(field.formControlName).value != null;
  }

  resetField(field: any, form: any): void {
    form.get(field.formControlName)?.reset();
  }

  getCode(value: ILookup | string): string {
    return HelperService.getLookupCode(value);
  }

  static getLookupCode(value: ILookup | string): string {
    if (!value) {
      return null;
    }

    return typeof value === 'object' ? value.code : value;
  }
}
