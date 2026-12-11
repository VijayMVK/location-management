import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'app/core/services/alert.service';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { IVersion } from 'app/shared/models/version.model';
import { of } from 'rxjs';
import { PaxConfigurationService } from '../../services/pax-configuration.service';
import {
    API_PAX_CONFIGURATION_BREAKOUT_FLAGS,
    PaxBreakoutFlags,
    PaxConfigurationFlagsDTO,
} from './pax-breakout-flags/pax-breakout-flags.constants';
import { PaxConfigurationVersionsOverviewComponent } from './pax-configuration-versions-overview/pax-configuration-versions-overview.component';
import { PaxConfigurationComponent } from './pax-configuration.component';

describe('PaxConfigurationComponent', () => {
    let component: PaxConfigurationComponent;
    let fixture: ComponentFixture<PaxConfigurationComponent>;
    let alertService: AlertService;
    let paxConfigurationService: PaxConfigurationService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        const alertServiceMock = {
            success: jest.fn(),
            get: jest.fn(() => [])
        };

        TestBed.configureTestingModule({
            imports: [PaxConfigurationComponent, PaxConfigurationVersionsOverviewComponent],
            providers: [
                { provide: AlertService, useValue: alertServiceMock },
                { provide: ActivatedRoute, useValue: { params: of({}) } },
                provideHttpClient(),
                provideHttpClientTesting(),
                PaxConfigurationService
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxConfigurationComponent);
        component = fixture.componentInstance;
        alertService = TestBed.inject(AlertService);
        paxConfigurationService = TestBed.inject(PaxConfigurationService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should initialize correctly', () => {
        expect(component.successMessage).toBe('Configuration version has been successfully saved!');
        expect(component.paxConfiguration).toBeUndefined();
        expect(component.version).toBeUndefined();
        expect(component.previousVersion).toBeUndefined();
    });

    it('should update configuration and set paxConfiguration', () => {
        const mockConfiguration: IPaxConfigurationSelection = { subregion: {}, company: {}, country: {}, operation: {} };
        component.updateConfiguration(mockConfiguration);
        expect(component.paxConfiguration).toEqual(mockConfiguration);
    });

    it('should call closeEditor if updateConfiguration receives null', () => {
        component.versionsOverview = {} as any;
        const spy = jest.spyOn(component, 'closeEditor');
        component.updateConfiguration(null);
        expect(spy).toHaveBeenCalled();
    });

    it('should update version', () => {
        const version: IVersion = { id: 1, name: 'V1' };
        component.updateVersion(version);
        expect(component.version).toEqual(version);
    });

    it('should update previous version', () => {
        const version: IVersion = { id: 2, name: 'Previous' };
        component.updatePreviousVersion(version);
        expect(component.previousVersion).toEqual(version);
    });

    it('should close editor without refreshing versions', () => {
        component.updateVersion({ id: 1, name: 'V1' });

        const mockOverview: any = {
            selectedVersion: { id: 1 },
            isEditorOpen: true,
            versionsTable: { reset: jest.fn() }
        };
        component.versionsOverview = mockOverview;

        component.closeEditor();

        expect(component.version).toBeNull();
        expect(mockOverview.selectedVersion).toBeUndefined();
        expect(mockOverview.isEditorOpen).toBe(false);
        expect(mockOverview.versionsTable.reset).not.toHaveBeenCalled();
    });

    it('should close editor and refresh versions and show success message', () => {
        const mockReset = jest.fn();
        const mockOverview: any = {
            selectedVersion: {},
            isEditorOpen: true,
            hasVersions: true,
            versionsTable: { reset: mockReset }
        };
        component.versionsOverview = mockOverview;
        component.updateVersion({ id: 1, name: 'V1' });

        component.closeEditor(true);

        expect(component.version).toBeNull();
        expect(mockOverview.selectedVersion).toBeUndefined();
        expect(mockOverview.isEditorOpen).toBe(false);
        expect(mockReset).toHaveBeenCalled();
        expect(alertService.success).toHaveBeenCalledWith(component.successMessage, null, null);
    });

    it('should refreshVersions and set hasVersions to true if none exist', () => {
        const mockOverview: any = {
            hasVersions: false,
            versionsTable: { reset: jest.fn() }
        };
        component.versionsOverview = mockOverview;

        component.refreshVersions();

        expect(mockOverview.hasVersions).toBe(true);
        expect(mockOverview.versionsTable.reset).not.toHaveBeenCalled();
    });

    it('should trigger success alert in onSuccess', () => {
        component.onSuccess();
        expect(alertService.success).toHaveBeenCalledWith(component.successMessage, null, null);
    });

    it('should save pax breakout flags through the API', () => {
        const payload: PaxBreakoutFlags = {
            byTerminalStore: true,
            byDestination: true,
            byDestinationByTerminal: false
        };
        const expectedResponse = new PaxConfigurationFlagsDTO(42, payload);

        paxConfigurationService.saveBreakoutFlags(payload, 42).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(req => req.url.includes(API_PAX_CONFIGURATION_BREAKOUT_FLAGS));

        expect(req.request.method).toBe('PUT');
        expect(req.request.urlWithParams).toContain('operationId=42');
        expect(req.request.body).toEqual(expectedResponse);

        req.flush(expectedResponse);
        httpTestingController.verify();
    });

    it('should call getBreakoutFlags when updateConfiguration has an operation', () => {
        const mockFlags: PaxBreakoutFlags = {
            byTerminalStore: true,
            byDestination: false,
            byDestinationByTerminal: false,
        };

        const operationId = 42;
        component.updateConfiguration({
            operation: { id: operationId },
        } as IPaxConfigurationSelection);

        const req = httpTestingController.expectOne(req =>
            req.method === 'GET' && req.url.includes(`${API_PAX_CONFIGURATION_BREAKOUT_FLAGS}/${operationId}`)
        );

        expect(req.request.method).toBe('GET');
        expect(component.canViewPaxBreakoutFlags()).toBe(true);

        req.flush(new PaxConfigurationFlagsDTO(operationId, mockFlags));
        expect(component.paxBreakoutFlags()).toEqual(mockFlags);
    });
});
