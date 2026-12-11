import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserFiltersComponent } from './user-filters.component';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { By } from '@angular/platform-browser';
import { LOCATION_SIZE_ALL_COLS } from 'app/shared/constants/location-size-overview-table.constants';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSave } from '@fortawesome/free-solid-svg-icons';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { LOCATION_LAYOUT_ALL_COLUMNS } from 'app/shared/constants/location-layout-overview-table.constants';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { AllAreSelectedPipe } from 'app/shared/pipes/all-are-selected.pipe';
import { ORGANIC_GROWTH_ALL_COLUMNS } from 'app/shared/constants/organic-growth-overview-table.constants';
import { LOYALTY_ALL_COLUMNS } from 'app/shared/constants/loyalty-overview-table.constants';

describe('UserFiltersComponent', () => {
    let component: UserFiltersComponent;
    let fixture: ComponentFixture<UserFiltersComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [UserFiltersComponent, AllAreSelectedPipe, MatCheckboxModule, MatButtonModule, MatDividerModule, FontAwesomeModule]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSave);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(UserFiltersComponent);
        component = fixture.componentInstance;
    });

    it('should initialize columns based on screenName', () => {
        const userFilters: IUserFilters = {
            screenName: 'Location Size',
            filters: ''
        };

        component.userFilters = userFilters;
        expect(component.columns).toEqual(LOCATION_SIZE_ALL_COLS);
    });

    it('should select and deselect all filters when checkbox is toggled', () => {
        const userFilters: IUserFilters = {
            screenName: 'Location Size',
            filters: "{\"localShopCode\": true,\"hfmShopCode\": true }"
        };

        component.userFilters = userFilters;
        fixture.detectChanges();

        const checkbox = fixture.debugElement.query(By.css('mat-checkbox'));
        checkbox.triggerEventHandler('change', { checked: true } as MatCheckboxChange);

        for (const filter of component.filters) {
            expect(filter.isVisible).toBe(true);
        }
        checkbox.triggerEventHandler('change', { checked: false } as MatCheckboxChange);
        for (const filter of component.filters) {
            expect(filter.isVisible).toBe(false);
        }
    });

    it('should sort filters based on column order', () => {
        component.columns = [
            { field: 'name', header: 'Name' },
            { field: 'age', header: 'Age' },
            { field: 'location', header: 'Location' }
        ] as any[];

        component.filters = [
            { header: 'Location', field: 'location', isVisible: true },
            { header: 'Name', field: 'name', isVisible: true },
            { header: 'Age', field: 'age', isVisible: true }
        ];

        component.sortFiltersByColumns();

        expect(component.filters[0].field).toBe('name');
        expect(component.filters[1].field).toBe('age');
        expect(component.filters[2].field).toBe('location');
    });

    it('should emit filters when save() is called', () => {
        jest.spyOn(component.userFiltersSaved, 'next');
        component.filters = [
            { header: 'Name', field: 'name', isVisible: true },
            { header: 'Age', field: 'age', isVisible: false }
        ];
        component.save();
        expect(component.userFiltersSaved.next).toHaveBeenCalledWith(component.filters);
    });

    it('should instantiate columns based on screenName', () => {
        const userFilters: IUserFilters = {
            screenName: 'Location Layout Overview',
            filters: ''
        };
        component.userFilters = userFilters;
        expect(component.columns).toEqual(LOCATION_LAYOUT_ALL_COLUMNS);
    });

    it('should instantiate organic growth columns based on screenName', () => {
        const userFilters: IUserFilters = {
            screenName: 'Organic Growth',
            filters: ''
        };
        component.instantiateColumns(userFilters);
        expect(component.columns).toEqual(ORGANIC_GROWTH_ALL_COLUMNS);
    });

    it('should instantiate loyalty columns based on screenName', () => {
        const userFilters: IUserFilters = {
            screenName: 'Loyalty Management',
            filters: ''
        };
        component.instantiateColumns(userFilters);
        expect(component.columns).toEqual(LOYALTY_ALL_COLUMNS);
    });

    it('should not instantiate columns if userFilters is null', () => {
        component.columns = [{ header: 'Test', field: 'test', type: 'string', columnSize: 100 }];
        component.userFilters = null;
        expect(component.columns).toEqual([{ header: 'Test', field: 'test', type: 'string', columnSize: 100 }]);
    });

    it('should instantiate filters based on userFilters.filters', () => {
        component.columns = [
            { header: 'Name', field: 'name', type: 'string', columnSize: 100 } as IGridColumn,
            { header: 'Age', field: 'age', type: 'number', columnSize: 100 } as IGridColumn,
        ];
        const userFilters: IUserFilters = {
            screenName: 'Location Management',
            filters: "{\"localShopCode\": true,\"hfmShopCode\": true }"
        };
        component.userFilters = userFilters;
        expect(component.filters).toEqual([]);
    });

    it('should not instantiate filters if userFilters is null', () => {
        component.filters = [{ header: 'Test', field: 'test', isVisible: true }];
        component.userFilters = null;
        expect(component.filters).toEqual([{ header: 'Test', field: 'test', isVisible: true }]);
    });

    it('should update selectedFilter', () => {
        const event = { checked: true } as MatCheckboxChange;
        component.onFilterChange(event);
        expect(component.selectedFilter).toBe(event);
    });
});
