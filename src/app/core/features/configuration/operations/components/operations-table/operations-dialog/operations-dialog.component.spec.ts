import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TableModule } from 'primeng/table';
import { TreeTableModule } from 'primeng/treetable';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HelperService } from 'app/core/services/helper.service';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ChangeDetectorRef } from '@angular/core';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { OperationsDialogComponent } from './operations-dialog.component';
import { OPERATIONS_COMPANIES_TABLE_COLUMNS, OPERATIONS_TRANSIT_LOCATIONS_TABLE_COLUMNS } from 'app/core/features/configuration/operations/constants/operations-dialog-table.constants';

describe('TestComponent', () => {
    let fixture: ComponentFixture<OperationsDialogComponent>;
    let component: OperationsDialogComponent;

    const operationMock = {
        id: 1,
        code: '1010',
        name: 'Piraeus',
        companies: [
            {
                code: 'AB',
                id: 1,
            },
        ],
        transitLocations: [
            {
                name: 'ABC',
                id: 2,
            },
        ],
    };

    const mockHelperService = {
        gridHasVerticalScrollbar: jest.fn().mockReturnValue('some-class'),
        detectChanges: jest.fn(),
    };

    const configureComponent = async (display: 'companies' | 'transitLocations') => {
        await TestBed.configureTestingModule({
            imports: [
                OperationsDialogComponent,
                TableModule,
                TreeTableModule,
                BrowserAnimationsModule,
                MatDialogModule,
                MatTooltipModule,
                MatButtonModule,
                FontAwesomeModule,
            ],
            providers: [
                {
                    provide: MAT_DIALOG_DATA,
                    useValue: {
                        display,
                        operation: operationMock,
                    },
                },
                { provide: HelperService, useValue: mockHelperService },
                ChangeDetectorRef,
            ],
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
        fixture = TestBed.createComponent(OperationsDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    };

    it('should create the component (display = "companies")', async () => {
        await configureComponent('companies');
        expect(component).toBeTruthy();
    });

    it('should mark row as processed when display = "companies"', async () => {
        await configureComponent('companies');
        expect(component.tableRows).toBeDefined();
        expect(component.tableColumns).toEqual(OPERATIONS_COMPANIES_TABLE_COLUMNS);
    });

    it('should mark row as transformed when display = "transitLocations"', async () => {
        await configureComponent('transitLocations');
        expect(component.tableRows).toBeDefined();
        expect(component.tableColumns).toEqual(OPERATIONS_TRANSIT_LOCATIONS_TABLE_COLUMNS);
    });

    it('should set hasVerticalScrollbar correctly after view init', fakeAsync(() => {
        tick();
        expect(typeof component.hasVerticalScrollbar).toBe('boolean');
    }));
});















