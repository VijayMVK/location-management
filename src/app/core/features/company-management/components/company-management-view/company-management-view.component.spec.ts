import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { CompanyManagementViewComponent } from './company-management-view.component';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { CompanyManagementAddEditService } from '../../services/company-management-add-edit.service';
import { CompanyManagementHistoryDialogService } from '../../services/company-management-history-dialog.service';
import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { HelperService } from 'app/core/services/helper.service';


describe('CompanyManagementViewComponent', () => {
    let component: CompanyManagementViewComponent;
    let fixture: ComponentFixture<CompanyManagementViewComponent>;
    const mockFormService = {
        getFormSections: jest.fn().mockReturnValue([
            { fields: [{ name: 'field1' }] },
            { fields: [{ name: 'field2' }, { name: 'field3' }] }
        ])
    };

    const mockAddEditService = {
        getCompanyDetails: jest.fn()
    };

    const mockHelperService = {
        initializeExpandedTabs: jest.fn().mockReturnValue([true, true])
    };

    const mockRouter = {
        navigate: jest.fn()
    };

    const mockStickyHeaderService = {
        switchBetweenStickyAndNonStickyHeader: jest.fn()
    };

    const mockActivatedRoute: any = {
        params: of({})
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CompanyManagementViewComponent],
            providers: [
                { provide: CompanyFormService, useValue: mockFormService },
                { provide: CompanyManagementAddEditService, useValue: mockAddEditService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: Router, useValue: mockRouter },
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: StickyHeaderService, useValue: mockStickyHeaderService },
                { provide: MatDialog, useValue: {} },
                { provide: CompanyManagementPermissionsService, useValue: {} },
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn() } },
                { provide: CompanyManagementHistoryDialogService, useValue: {} }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(CompanyManagementViewComponent);
        component = fixture.componentInstance;
        jest.spyOn(component as any, 'mapResponseToCompanyDetailsView').mockImplementation((resp) => resp);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should initialize component without ID in route', () => {
        mockActivatedRoute.params = of({});
        component.ngOnInit();
        expect(component.sections.length).toBe(2);
        expect(component.fields.length).toBe(3); // 1 + 2
        expect(component.expandedTabs).toEqual([true, true]);
        expect(mockFormService.getFormSections).toHaveBeenCalled();
    });

    it('should fetch company details when route contains ID', () => {
        const companyData = { id: 10, name: 'Test Company' };
        mockActivatedRoute.params = of({ id: 10 });
        mockAddEditService.getCompanyDetails.mockReturnValue(of(companyData));
        component.ngOnInit();
        expect(mockAddEditService.getCompanyDetails).toHaveBeenCalledWith(10);
        expect(component.companyDetails).toEqual(companyData);
        expect(component.companyId).toBe(10);
    });

    it('should navigate away on company details fetch error', () => {
        mockActivatedRoute.params = of({ id: 99 });
        mockAddEditService.getCompanyDetails.mockReturnValue(throwError(() => new Error('API Error')));
        component.ngOnInit();
        expect(mockAddEditService.getCompanyDetails).toHaveBeenCalledWith(99);
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/companies/overview']);
    });

    it('should call stickyHeaderService on window scroll', () => {
        component.onWindowScroll({});
        expect(mockStickyHeaderService.switchBetweenStickyAndNonStickyHeader).toHaveBeenCalled();
    });
});