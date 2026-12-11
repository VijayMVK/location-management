import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { DatePipe } from '@angular/common';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';
import { API_SM_PAX, PaxOverviewService } from '../../../services/pax-overview.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { PaxOverviewActionsComponent } from './pax-overview-actions.component';
import { AccountService } from 'app/core/services/account.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { MONTHLY_GRANULARITY } from 'app/shared/constants/pax-granularity-options.constants';
import { PAX_BY_DESTINATION_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';
import * as fileSaver from 'file-saver';
import * as focusUtil from 'app/shared/utils/focus.util';

jest.mock('file-saver', () => ({
    saveAs: jest.fn(),
}));

describe('PaxOverviewActionsComponent', () => {
    let component: PaxOverviewActionsComponent;

    const mockDialog = {
        open: jest.fn().mockReturnValue({
            afterClosed: jest.fn().mockReturnValue(of(true)),
        }),
    };

    const mockPaxPermissionsService = {
        getMostPermissiveRoleAvailable: jest.fn(),
    };

    const mockPaxOverviewParamsService = {
        shouldExportByMainShop: jest.fn(),
        getIsPaxByTerminalParam: jest.fn(),
        getPeriodParam: jest.fn(),
        getIsMonthlyParam: jest.fn(),
    };

    const mockPaxOverviewService = {
        exportExcel: jest.fn(),
    };

    const mockParsingInProgressService = {
        openParsingInProgressDialog: jest.fn(),
    };

    beforeAll(() => {
        window.open = jest.fn();
    });

    afterAll(() => {
        jest.restoreAllMocks();
    });

    beforeEach(() => {
        jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);

        TestBed.configureTestingModule({
            imports: [PaxOverviewActionsComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: DatePipe, useValue: {} },
                { provide: PaxPermissionsService, useValue: mockPaxPermissionsService },
                { provide: PaxOverviewParamsService, useValue: mockPaxOverviewParamsService },
                { provide: PaxOverviewService, useValue: mockPaxOverviewService },
                { provide: ParsingInProgressService, useValue: mockParsingInProgressService },
            ],
        });

        const fixture = TestBed.createComponent(PaxOverviewActionsComponent);
        component = fixture.componentInstance;

        component.configuration = {
            subregions: [{ id: 1 }],
            countries: [{ id: 2 }],
            companies: [{ id: 3 }],
        } as any;

        component.paxDataType = 'mock-pax-data-type';
        component.period = {} as any;
        component.granularity = 'mock-granularity';
    });

    it('should initialize correctly', () => {
        mockPaxPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.PAX_CONTRIBUTOR,
        });

        mockPaxOverviewParamsService.shouldExportByMainShop.mockReturnValue(true);

        component.ngOnInit();

        expect(component.canExportByMainShop).toBe(true);
        expect(component.hasUploadAccess).toBe(true);
        expect(mockPaxOverviewParamsService.shouldExportByMainShop).toHaveBeenCalledWith('mock-pax-data-type');
        expect(mockPaxPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should determine if upload is displayed for valid roles', () => {
        mockPaxPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.PAX_SUPERVISOR,
        });

        const result = component.isUploadDisplayed();

        expect(result).toBe(true);
        expect(mockPaxPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should return false for invalid upload role', () => {
        mockPaxPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: 'INVALID_ROLE',
        });

        const result = component.isUploadDisplayed();

        expect(result).toBe(false);
        expect(mockPaxPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should open upload dialog and emit grid refresh', () => {
        const emitSpy = jest.spyOn(component.gridRefreshed, 'emit');

        component.openUploadDialog();

        expect(focusUtil.blurActiveElement).toHaveBeenCalled();
        expect(mockDialog.open).toHaveBeenCalled();
        expect(emitSpy).toHaveBeenCalledWith();
    });

    it('should handle upload dialog close without emitting', () => {
        mockDialog.open.mockReturnValueOnce({
            afterClosed: jest.fn().mockReturnValue(of(false)),
        });

        const emitSpy = jest.spyOn(component.gridRefreshed, 'emit');

        component.openUploadDialog();

        expect(focusUtil.blurActiveElement).toHaveBeenCalled();
        expect(mockDialog.open).toHaveBeenCalled();
        expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should export Excel and save the file', () => {
        const saveAs = fileSaver.saveAs;
        mockParsingInProgressService.openParsingInProgressDialog.mockReturnValue({
            close: jest.fn(),
        });
        mockPaxOverviewParamsService.getIsPaxByTerminalParam.mockReturnValue(true);

        mockPaxOverviewService.exportExcel.mockReturnValue(
            of({
                body: new Blob(),
                headers: { get: jest.fn().mockReturnValue('mock-file.xlsx') },
            })
        );

        component.exportExcel(true);

        expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
        expect(mockPaxOverviewService.exportExcel).toHaveBeenCalledWith({
            isMainShop: true,
            subregionIds: [1],
            countryIds: [2],
            companyIds: [3],
            period: undefined,
            isTerminalShop: true,
            isMonthly: undefined,
            isDestinationByTerminal: false,
        });
        expect(saveAs).toHaveBeenCalledWith(expect.any(Blob), 'mock-file.xlsx');
    });

    it('should handle error during export Excel gracefully', () => {
        mockPaxOverviewService.exportExcel.mockReturnValue(throwError(() => new Error('Export failed')));

        expect(() => component.exportExcel(true)).not.toThrow();
        expect(mockPaxOverviewService.exportExcel).toHaveBeenCalled();
    });

    it('should set isDestinationByTerminal=true when pax data type is destination by terminal', () => {
        mockPaxOverviewService.exportExcel.mockReturnValue(
            of({
                body: new Blob(),
                headers: { get: jest.fn().mockReturnValue('mock-file.xlsx') },
            })
        );
        component.paxDataType = PAX_BY_DESTINATION_BY_TERMINAL;

        component.exportExcel(true);

        expect(mockPaxOverviewService.exportExcel).toHaveBeenCalledWith(
            expect.objectContaining({ isDestinationByTerminal: true })
        );
    });
});

const PAX_API = API_SM_PAX;

describe('PaxOverviewActionsComponent (integration)', () => {
    let component: PaxOverviewActionsComponent;
    let fixture: ComponentFixture<PaxOverviewActionsComponent>;
    let httpMock: HttpTestingController;
    let hasRoleMock: jest.Mock;

    beforeAll(() => {
        window.open = jest.fn();
    });

    beforeEach(async () => {
        hasRoleMock = jest.fn().mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_MANAGER);

        await TestBed.configureTestingModule({
            imports: [PaxOverviewActionsComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                PaxOverviewService,
                PaxPermissionsService,
                PaxOverviewParamsService,
                DatePipe,
                { provide: AccountService, useValue: { hasRole: hasRoleMock } },
                { provide: MatDialog, useValue: { open: jest.fn() } },
                {
                    provide: ParsingInProgressService,
                    useValue: {
                        openParsingInProgressDialog: jest.fn(),
                        closeParsingInProgressDialog: jest.fn(),
                    },
                },
            ],
        }).compileComponents();

        TestBed.inject(FaIconLibrary).addIconPacks(fas);
        httpMock = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(PaxOverviewActionsComponent);
        component = fixture.componentInstance;

        component.configuration = {
            subregions: [{ id: 1 }],
            countries: [{ id: 2 }],
            companies: [{ id: 3 }],
        } as any;
        component.granularity = MONTHLY_GRANULARITY;
        component.period = { startDate: new Date('2024-01-01'), endDate: new Date('2024-03-31') } as any;
        component.paxDataType = { value: 'BY_SHOP' } as any;

        fixture.detectChanges();
    });

    afterEach(() => {
        httpMock.verify();
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('isUploadDisplayed() — via real PaxPermissionsService', () => {
        it('should return true when AccountService reports PAX_SUPERVISOR role', () => {
            hasRoleMock.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_SUPERVISOR);

            expect(component.isUploadDisplayed()).toBe(true);
        });

        it('should return true when AccountService reports PAX_CONTRIBUTOR role', () => {
            hasRoleMock.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_CONTRIBUTOR);

            expect(component.isUploadDisplayed()).toBe(true);
        });

        it('should return false when AccountService reports only PAX_MANAGER role', () => {
            hasRoleMock.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_MANAGER);

            expect(component.isUploadDisplayed()).toBe(false);
        });

        it('should set hasUploadAccess during ngOnInit based on the resolved role', () => {
            expect(component.hasUploadAccess).toBe(false);
        });
    });

    describe('exportExcel()', () => {
        it('should POST to /pax/exports with isMainShop=true and the configured selection params', () => {
            component.exportExcel(true);

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/exports`);
            expect(req.request.method).toBe('POST');
            expect(req.request.params.get('isMainShop')).toBe('true');
            expect(req.request.params.getAll('subregionIds')).toContain('1');
            expect(req.request.params.getAll('countryIds')).toContain('2');
            expect(req.request.params.getAll('companyIds')).toContain('3');
            expect(req.request.params.get('isMonthly')).toBe('true');
            expect(req.request.params.get('isDestinationByTerminal')).toBe('false');

            req.flush(new Blob(['data'], { type: 'octet/stream' }), {
                headers: { filename: 'pax-export.xlsx' },
            });

            expect(fileSaver.saveAs).toHaveBeenCalled();
        });

        it('should POST with isMainShop=false when called with false', () => {
            component.exportExcel(false);

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/exports`);
            expect(req.request.params.get('isMainShop')).toBe('false');

            req.flush(new Blob(), { headers: { filename: 'pax-export.xlsx' } });
        });

        it('should include the period params derived from the configured dates and granularity', () => {
            component.exportExcel(true);

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/exports`);
            const periodParam = req.request.params.get('period');
            expect(periodParam).toContain('202401');
            expect(periodParam).toContain('202403');

            req.flush(new Blob(), { headers: { filename: 'pax-export.xlsx' } });
        });

        it('should send isDestinationByTerminal=true for destination by terminal tab', () => {
            component.paxDataType = PAX_BY_DESTINATION_BY_TERMINAL;

            component.exportExcel(true);

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/exports`);
            expect(req.request.params.get('isDestinationByTerminal')).toBe('true');

            req.flush(new Blob(), { headers: { filename: 'pax-export.xlsx' } });
        });
    });
});
