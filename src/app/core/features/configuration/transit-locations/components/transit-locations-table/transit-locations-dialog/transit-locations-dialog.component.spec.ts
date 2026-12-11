import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { TableModule } from 'primeng/table';
import { TreeTableModule } from 'primeng/treetable';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { TransitLocationsDialogComponent } from './transit-locations-dialog.component';
import { HelperService } from 'app/core/services/helper.service';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ChangeDetectorRef } from '@angular/core';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { TRANSIT_LOCATIONS_DIALOG_TABLE_COLUMNS } from 'app/core/features/configuration/transit-locations/constants/transit-locations-dialog-table.constants';

describe('TransitLocationsDialogComponent', () => {
    let component: TransitLocationsDialogComponent;
    let fixture: ComponentFixture<TransitLocationsDialogComponent>;
    const mockData = {
        transitLocation: {
            terminals: [
                {
                    name: 'AB',
                },
            ],
        },
    };

    const mockHelperService = {
        gridHasVerticalScrollbar: jest.fn().mockReturnValue('some-class'),
        detectChanges: jest.fn(),
    };

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [
                TransitLocationsDialogComponent,
                TableModule,
                TreeTableModule,
                BrowserAnimationsModule,
                MatDialogModule,
                MatTooltipModule,
                MatButtonModule,
                FontAwesomeModule,
            ],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: mockData },
                { provide: HelperService, useValue: mockHelperService },
                ChangeDetectorRef,
            ],
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(TransitLocationsDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should load tableRows from transitLocation terminals data', () => {
        expect(component.tableRows).toBeDefined();
        expect(component.tableRows).toEqual(mockData.transitLocation.terminals);
        expect(component.tableColumns).toEqual(TRANSIT_LOCATIONS_DIALOG_TABLE_COLUMNS);
    });

    it('should set hasVerticalScrollbar correctly after view init', fakeAsync(() => {
        tick();
        expect(typeof component.hasVerticalScrollbar).toBe('boolean');
    }));
});















