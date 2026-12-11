import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LoyaltyPartnerProgramsDialogComponent } from './loyalty-partner-programs-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { HelperService } from 'app/core/services/helper.service';
import { LoyaltyOverviewService } from '../../../../services/loyalty-overview.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { of } from 'rxjs';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { ILookup } from 'app/shared/models/lookup.model';
import { PARTNER_PROGRAMS_TABLE_COLUMNS } from 'app/core/features/location-loyalty/constants/loyalty-partner-programs-table-columns.constants';

describe('LoyaltyPartnerProgramsDialogComponent', () => {
    let component: LoyaltyPartnerProgramsDialogComponent;
    let fixture: ComponentFixture<LoyaltyPartnerProgramsDialogComponent>;
    let mockLoyaltyOverviewService: jest.Mocked<LoyaltyOverviewService>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LoyaltyPartnerProgramsDialogComponent>>;
    let mockTrackByService: jest.Mocked<LocationManagementTrackByService>;

    beforeEach(async () => {
        mockLoyaltyOverviewService = {
            getPartnerProgramsByLocation: jest.fn().mockReturnValue(of([])),
        } as unknown as jest.Mocked<LoyaltyOverviewService>;

        mockHelperService = {
            addLabelAndSortByCode: jest.fn((data) => data),
        } as unknown as jest.Mocked<HelperService>;

        mockDialogRef = {
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<LoyaltyPartnerProgramsDialogComponent>>;

        mockTrackByService = { trackById: jest.fn() } as unknown as jest.Mocked<LocationManagementTrackByService>;

        await TestBed.configureTestingModule({
            imports: [LoyaltyPartnerProgramsDialogComponent, BrowserAnimationsModule, MatDialogModule],
            providers: [
                { provide: LoyaltyOverviewService, useValue: mockLoyaltyOverviewService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { locationId: 123 } },
                { provide: LocationManagementTrackByService, useValue: mockTrackByService },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LoyaltyPartnerProgramsDialogComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize loyaltyData correctly', () => {
        expect(component.loyaltyData).toEqual({ locationId: 123 });
    });

    it('should call getPartnerPrograms on ngOnInit', () => {
        jest.spyOn(component, 'getPartnerPrograms');
        component.ngOnInit();
        expect(component.getPartnerPrograms).toHaveBeenCalled();
    });

    it('should call loyaltyOverviewService.getPartnerProgramsByLocation with id and update tableRows', () => {
        const mockResponse: ILookup[] = [
            { id: 1, code: 'Earn membership points' }
        ];
        mockLoyaltyOverviewService.getPartnerProgramsByLocation.mockReturnValue(of(mockResponse));
        component.getPartnerPrograms();
        expect(mockLoyaltyOverviewService.getPartnerProgramsByLocation).toHaveBeenCalledWith(123);
        expect(mockHelperService.addLabelAndSortByCode).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(component.tableRows).toEqual(mockResponse);
        expect(component.totalRecords).toBe(1);
    });

    it('should track rows by id', () => {
        const row = { id: 5 };
        expect(component.rowTrackById(0, row)).toBe(5);
    });

    it('should close the dialog when close() is called', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should initialize properties with default values', () => {
        expect(component.partnerProgramsTableColumns).toEqual(PARTNER_PROGRAMS_TABLE_COLUMNS);
        expect(component.rowsPerPage).toBe(ITEMS_PER_PAGE);
    });
});
