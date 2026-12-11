import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatCheckboxChange, MatCheckbox } from '@angular/material/checkbox';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import { LOYALTY_SCREEN_NAME } from 'app/shared/constants/location-loyalty-general.constants';
import { LOCATION_MANAGEMENT_ALL_COLUMNS } from 'app/shared/constants/location-management-overview-table.constants';
import { LOCATION_LAYOUT_ALL_COLUMNS } from 'app/shared/constants/location-layout-overview-table.constants';
import { LOCATION_SIZE_ALL_COLS } from 'app/shared/constants/location-size-overview-table.constants';
import { ORGANIC_GROWTH_ALL_COLUMNS } from 'app/shared/constants/organic-growth-overview-table.constants';
import { LOYALTY_ALL_COLUMNS } from 'app/shared/constants/loyalty-overview-table.constants';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatDivider } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';
import { AllAreSelectedPipe } from '../../pipes/all-are-selected.pipe';

@Component({
    selector: 'jhi-user-filters',
    templateUrl: './user-filters.component.html',
    styleUrls: ['../../../location-management.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, MatCheckbox, MatDivider, FormsModule, AllAreSelectedPipe]
})
export class UserFiltersComponent {
    @Input() set userFilters(userFilters: IUserFilters) {
        if (!userFilters) {
            return;
        }
        this.instantiateColumns(userFilters);
        this.instantiateFilters(userFilters);
    }
    @Output() userFiltersSaved: EventEmitter<any> = new EventEmitter();

    columns: IGridColumn[];
    filters: { header: string; field: string; isVisible: boolean }[] = [];
    selectedFilter: MatCheckboxChange = <MatCheckboxChange>{};

    constructor() { }

    instantiateColumns(userFilters: IUserFilters) {
        switch (userFilters.screenName) {
            case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT:
                this.columns = [...LOCATION_MANAGEMENT_ALL_COLUMNS];
                break;
            case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_SIZE:
                this.columns = [...LOCATION_SIZE_ALL_COLS];
                break;
            case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LAYOUT_OVERVIEW:
                this.columns = [...LOCATION_LAYOUT_ALL_COLUMNS];
                break;
            case LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH:
                this.columns = [...ORGANIC_GROWTH_ALL_COLUMNS];
                break;
            case LOYALTY_SCREEN_NAME:
                this.columns = [...LOYALTY_ALL_COLUMNS];
                break;
        }
    }

    instantiateFilters(userFilters: IUserFilters): void {
        if (!userFilters) {
            return;
        }
        this.filters = [];
        for (const key of Object.keys(userFilters.filters)) {
            const column: IGridColumn = this.columns.find(col => col.field === key);
            if (column) {
                this.filters.push({
                    header: column.header,
                    field: key,
                    isVisible: userFilters.filters[key]
                });
            }
        };

        this.sortFiltersByColumns();
    }

    sortFiltersByColumns(): void {
        this.filters.sort((f1, f2) => {
            const f1Index = this.columns.findIndex(col => col.field === f1.field);
            const f2Index = this.columns.findIndex(col => col.field === f2.field);

            return f1Index - f2Index;
        });
    }

    selectDeselectAll($event: MatCheckboxChange): void {
        for (const field of this.filters) {
            field.isVisible = $event.checked
        }
    }

    onFilterChange(filter: MatCheckboxChange): void {
        this.selectedFilter = filter;
    }

    save(): void {
        this.userFiltersSaved.next(this.filters);
    }
}
