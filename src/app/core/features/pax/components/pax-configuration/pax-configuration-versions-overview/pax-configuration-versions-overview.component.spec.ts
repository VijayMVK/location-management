import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { of } from 'rxjs';
import { PaxConfigurationVersionsOverviewComponent } from './pax-configuration-versions-overview.component';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { AccountService } from 'app/core/services/account.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { PAX_CONFIGURATION_API_URL } from '../pax-breakout-flags/pax-breakout-flags.constants';

describe('PaxConfigurationVersionsOverviewComponent', () => {
    let component: PaxConfigurationVersionsOverviewComponent;
    let fixture: ComponentFixture<PaxConfigurationVersionsOverviewComponent>;

    const mockHelperService = {
        detectChanges: jest.fn(),
        sort: jest.fn().mockReturnValue('id,desc'),
    };

    const mockPaxConfigService = {
        checkForVersions: jest.fn().mockReturnValue(of(true)),
        getVersions: jest.fn().mockReturnValue(
            of({
                body: {
                    content: [{ id: 1, endDate: null }],
                    totalElements: 1,
                },
            })
        ),
    };

    const mockPaxPermissionsService = {
        getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: 'PAX_CONTRIBUTOR' }),
    };

    const mockMatDialog = {
        open: jest.fn().mockReturnValue({
            afterClosed: jest.fn().mockReturnValue(of(true)),
        }),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PaxConfigurationVersionsOverviewComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: HelperService, useValue: mockHelperService },
                { provide: PaxConfigurationService, useValue: mockPaxConfigService },
                { provide: PaxPermissionsService, useValue: mockPaxPermissionsService },
                { provide: MatDialog, useValue: mockMatDialog },
                LocationManagementTrackByService,
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxConfigurationVersionsOverviewComponent);
        component = fixture.componentInstance;

        component.configuration = {
            subregion: { id: 1 },
            country: { id: 2 },
        } as any;

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should check for versions on initialization', () => {
        component.checkForVersions();
        expect(mockPaxConfigService.checkForVersions).toHaveBeenCalledWith({
            subregionId: 1,
            countryId: 2,
        });
        expect(component.hasVersions).toBe(true);
    });

    it('should lazy load data', () => {
        const lazyLoadEvent = { first: 0, rows: 10 } as any;
        component.lazyLoad(lazyLoadEvent);

        expect(mockPaxConfigService.getVersions).toHaveBeenCalledWith({
            subregionId: 1,
            countryId: 2,
            page: 0,
            size: 10,
            sort: 'id,desc',
        });

        expect(component.rows).toEqual([{ id: 1, endDate: null }]);
        expect(component.totalRecords).toBe(1);
    });

    it('should select version and emit events', () => {
        const version = { id: 1, endDate: null } as any;
        component.rows = [version];
        component.selectVersion(version);
        expect(component.selectedVersion).toBe(version);
    });

    it('should detect missing end date', () => {
        component.selectedVersion = { id: 1, endDate: null } as any;
        expect(component.endDateIsMissing()).toBe(true);

        component.selectedVersion = { id: 1, endDate: '2024-01-01' } as any;
        expect(component.endDateIsMissing()).toBe(false);
    });

    it('should trigger discard dialog if end date is missing', () => {
        const version = { id: 1, endDate: null } as any;
        component.selectedVersion = version;

        component.conditionallySelectVersion(version);
    });

    it('should open the editor to add the first version', () => {
        component.addFirstVersion();
        expect(component.isEditorOpen).toBe(true);
    });

    it('should track rows by id', () => {
        const row = { id: 1 };
        expect(component.rowTrackById(row)).toBe(1);
    });
});

const PAX_API = PAX_CONFIGURATION_API_URL;

describe('PaxConfigurationVersionsOverviewComponent (integration)', () => {
    let component: PaxConfigurationVersionsOverviewComponent;
    let fixture: ComponentFixture<PaxConfigurationVersionsOverviewComponent>;
    let httpMock: HttpTestingController;
    let hasRoleMock: jest.Mock;

    const baseConfig = {
        subregion: { id: 1 },
        country: { id: 2 },
    } as any;

    beforeEach(async () => {
        hasRoleMock = jest.fn().mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_MANAGER);

        await TestBed.configureTestingModule({
            imports: [PaxConfigurationVersionsOverviewComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                PaxConfigurationService,
                PaxPermissionsService,
                DatePipe,
                LocationManagementTrackByService,
                { provide: AccountService, useValue: { hasRole: hasRoleMock } },
                { provide: MatDialog, useValue: { open: jest.fn() } },
                {
                    provide: HelperService,
                    useValue: {
                        detectChanges: jest.fn(),
                        sort: jest.fn().mockReturnValue('id,desc'),
                    },
                },
            ],
        }).compileComponents();

        TestBed.inject(FaIconLibrary).addIconPacks(fas);
        httpMock = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(PaxConfigurationVersionsOverviewComponent);
        component = fixture.componentInstance;
        component.configuration = baseConfig;
        fixture.detectChanges();
    });

    afterEach(() => httpMock.verify());

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('checkForVersions() — via @Input set paxConfiguration', () => {
        it('should send GET to /pax/any-rule-versions with subregionId and countryId, and set hasVersions when versions exist', () => {
            component.paxConfiguration = baseConfig;

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/any-rule-versions`);
            expect(req.request.method).toBe('GET');
            expect(req.request.params.get('subregionId')).toBe('1');
            expect(req.request.params.get('countryId')).toBe('2');
            req.flush(true);

            expect(component.hasVersions).toBe(true);
            expect(component.wasFetched).toBe(true);
        });

        it('should set hasVersions to false when no versions exist', () => {
            component.paxConfiguration = baseConfig;

            httpMock.expectOne(r => r.url === `${PAX_API}/any-rule-versions`).flush(false);

            expect(component.hasVersions).toBe(false);
        });

        it('should include companyId param when configuration has a company', () => {
            component.paxConfiguration = { ...baseConfig, company: { id: 10 } } as any;

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/any-rule-versions`);
            expect(req.request.params.get('companyId')).toBe('10');
            req.flush(true);
        });

        it('should include operationId param when configuration has an operation', () => {
            component.paxConfiguration = { ...baseConfig, operation: { id: 20 } } as any;

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/any-rule-versions`);
            expect(req.request.params.get('operationId')).toBe('20');
            req.flush(false);
        });
    });

    describe('lazyLoad() → populateVersionsTable()', () => {
        const stubVersions = [
            { id: 1, startDate: '2024-01-01', endDate: '2024-06-30' },
            { id: 2, startDate: '2023-01-01', endDate: '2023-12-31' },
        ];

        beforeEach(() => {
            component.versionsTable = { first: 0 } as any;
        });

        it('should send GET to /pax/rule-versions with pagination and selection params', () => {
            component.lazyLoad({ first: 0, rows: 10 } as any);

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/rule-versions`);
            expect(req.request.method).toBe('GET');
            expect(req.request.params.get('subregionId')).toBe('1');
            expect(req.request.params.get('countryId')).toBe('2');
            expect(req.request.params.get('page')).toBe('0');
            expect(req.request.params.get('size')).toBe('10');
            req.flush({ content: stubVersions, totalElements: 2 });

            expect(component.rows).toEqual(stubVersions);
            expect(component.totalRecords).toBe(2);
        });

        it('should calculate page correctly for non-first pages', () => {
            component.lazyLoad({ first: 20, rows: 10 } as any);

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/rule-versions`);
            expect(req.request.params.get('page')).toBe('2');
            req.flush({ content: [], totalElements: 0 });
        });

        it('should set rows to empty array and totalRecords to 0 when no versions exist', () => {
            component.lazyLoad({ first: 0, rows: 10 } as any);

            httpMock.expectOne(r => r.url === `${PAX_API}/rule-versions`).flush({ content: [], totalElements: 0 });

            expect(component.rows).toEqual([]);
            expect(component.totalRecords).toBe(0);
        });

        it('should not crash and rows should not be updated when the server returns an error', () => {
            expect(() => {
                component.lazyLoad({ first: 0, rows: 10 } as any);

                httpMock
                    .expectOne(r => r.url === `${PAX_API}/rule-versions`)
                    .flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
            }).not.toThrow();

            expect(component.rows).toEqual([]);
        });
    });

    describe('getPaxContributorOrSupervisor() — via real PaxPermissionsService', () => {
        it('should return true when AccountService reports PAX_SUPERVISOR role', () => {
            hasRoleMock.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_SUPERVISOR);

            expect(component.getPaxContributorOrSupervisor()).toBe(true);
        });

        it('should return true when AccountService reports PAX_CONTRIBUTOR role', () => {
            hasRoleMock.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_CONTRIBUTOR);

            expect(component.getPaxContributorOrSupervisor()).toBe(true);
        });

        it('should return false when AccountService reports only PAX_MANAGER role', () => {
            hasRoleMock.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_MANAGER);

            expect(component.getPaxContributorOrSupervisor()).toBe(false);
        });

        it('should reflect the permission at ngOnInit based on the account role', () => {
            expect(component.isPaxContributorOrSupervisor).toBe(false);
        });
    });
});
