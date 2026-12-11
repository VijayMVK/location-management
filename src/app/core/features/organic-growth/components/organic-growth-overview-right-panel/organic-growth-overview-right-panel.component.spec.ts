import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { OrganicGrowthOverviewRightPanelComponent } from './organic-growth-overview-right-panel.component';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { ORGANIC_GROWTH_DIALOG_ACTIONS, ORGANIC_GROWTH_SCOPES } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { IOrganicGrowthImpactedLocationsResponse, IReason, IRequestOrganicGrowth } from 'app/shared/models/organic-growth-general-info.model';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { ClipboardService } from 'ngx-clipboard';
import { By } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faCopy, faSave } from '@fortawesome/free-solid-svg-icons';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';
import { of } from 'rxjs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { OrganicGrowthOverviewDataService } from '../../services/organic-growth-overview-data.service';
import { IOrganicGrowthHistory } from 'app/core/features/organic-growth/models/organic-growth.model';

describe('OrganicGrowthOverviewRightPanelComponent', () => {
    let component: OrganicGrowthOverviewRightPanelComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewRightPanelComponent>;
    let clipboardServiceMock: jest.Mocked<ClipboardService>;
    let router: Router;
    let organicGrowthOverviewService: OrganicGrowthOverviewService;
    const REASON: IReason = { id: 1, adjustmentReasonCode: 'NCY ', adjustmentReasonDescription: 'New Current Year', direction: ReasonDirection.COUNTRY};
    const OG_COMMENTS: string = 'comments';
    const ID: number = 1;
    const LOCATION_ID: number = 1;
    const SAVE_BODY: IRequestOrganicGrowth = {
        id: ID,
        isInScope: true,
        comments: OG_COMMENTS,
        reasonId: REASON.id
    };
    const IMPACTED_LOCATIONS_RESPONSE: IOrganicGrowthImpactedLocationsResponse = {
        needsConfirmation: true,
        locations: [
            {
                locationId: 4085,
                current: true,
                globalStoreCode: 'CEIDFXMEX0020015',
                localStoreCode: '2154',
                locationDescription: 'MDZ field change 29012',
                terminal: 'CZM - Main Terminal',
                group: 'Dufry',
                company: 'CEI Mexico',
                ogScope: false,
                newOgScope: false,
                newAdjustmentReason: 'Grp: Other last year'
            },
            {
                locationId: 1598,
                current: false,
                globalStoreCode: 'DFXMEX0020021',
                localStoreCode: 'MXT887',
                locationDescription: '890S179-Cozumel Tgli Df new',
                terminal: 'CZM - Main Terminal',
                group: 'Dufry',
                company: 'Dufry Mexico SA de CV',
                ogScope: true,
                newOgScope: false,
                newAdjustmentReason: 'Grp: Other last year'
            }
        ]
    };
    const HISTORY_RESPONSE: IOrganicGrowthHistory[] = [
        {
            id: 1,
            lastUpdatedBy: 'User A',
            lastUpdatedDate: '2024-12-01',
            historyField: {
                type: 'text',
                history: 'Updated comment'
            }
        }
    ];
    const mockDialog = {
        open: jest.fn()
    };

    beforeEach(async () => {
        clipboardServiceMock = {
            copy: jest.fn()
        } as unknown as jest.Mocked<ClipboardService>;
        await TestBed.configureTestingModule({
            imports: [OrganicGrowthOverviewRightPanelComponent, ScopePipe, MatTooltipModule, MatIconModule, YesNoPipe, FontAwesomeModule, NoopAnimationsModule, MatDialogModule],
            providers: [
                Router,
                OrganicGrowthOverviewService,
                OrganicGrowthOverviewDataService,
                { provide: ClipboardService, useValue: clipboardServiceMock },
                { provide: MatDialog, useValue: mockDialog},
                provideHttpClient(), provideHttpClientTesting()
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faSave, faCopy);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthOverviewRightPanelComponent);
        component = fixture.componentInstance;
        router = TestBed.inject(Router);
        organicGrowthOverviewService = TestBed.inject(OrganicGrowthOverviewService);

        component.instantiateFormControl();
        component.id = ID;
        component.organicGrowthData = {
            location: { locationId: LOCATION_ID },
            period: null,
            isInScope: true,
            isIncluded: true,
            reason: REASON,
            ogComments: OG_COMMENTS,
            comments: null,
            ogDiscrepancies: null,
            userUpdated: false
        };
        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the form', () => {
        const form = component.ogForm;
        expect(form).toBeInstanceOf(FormGroup);
        expect(form.controls.included).toBeDefined();
        expect(form.controls.ogScope).toBeDefined();
        expect(form.controls.adjustmentReason).toBeDefined();
        expect(form.controls.comments).toBeDefined();
    });

    it('should navigate to location view', () => {
        jest.spyOn(router, 'navigate');
        component.navigateToLocationView();
        expect(router.navigate).toHaveBeenCalledWith([`/locations/view/${ID}`]);
    });

    it('should assign values', () => {
        component.assignValues();
        const form = component.ogForm;
        expect(form.controls.included.value).toBe(true);
        expect(form.controls.ogScope.value).toBe(ORGANIC_GROWTH_SCOPES.IN_SCOPE);
        expect(form.controls.adjustmentReason.value).toEqual(REASON);
        expect(form.controls.comments.value).toEqual(OG_COMMENTS);
    });

    it('should clear adjustment reason on Not In Scope -> In Scope transition', () => {
        jest.spyOn(organicGrowthOverviewService, 'getReasons').mockReturnValue(of([] as any));
        component.ngOnInit();
        component.isPanelInEditMode = true;
        component.assignValues();

        component.ogFormControl.ogScope.setValue(ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE);
        component.ogFormControl.adjustmentReason.setValue(REASON);

        component.ogFormControl.ogScope.setValue(ORGANIC_GROWTH_SCOPES.IN_SCOPE);

        expect(component.ogFormControl.adjustmentReason.value).toBeNull();
        expect(component.ogFormControl.adjustmentReason.disabled).toBe(true);
    });

    it('should save the form', () => {
        jest.spyOn(organicGrowthOverviewService, 'saveOrganicGrowth');
        jest.spyOn(component, 'onSuccess');
        jest.spyOn(component, 'onError');
        component.assignValues();
        component.save();

        expect(organicGrowthOverviewService.saveOrganicGrowth).toHaveBeenCalledWith(SAVE_BODY);
    });

    it('should close the right panel', () => {
        jest.spyOn(component.rightPanelClosed, 'emit');
        component.close();
        expect(component.rightPanelClosed.emit).toHaveBeenCalledWith(true);
    });

    it('should save directly when impacted locations response does not need confirmation', () => {
        jest.spyOn(organicGrowthOverviewService, 'getImpactedLocations').mockReturnValue(of({
            needsConfirmation: false,
            locations: []
        }));
        jest.spyOn(component, 'save').mockReturnValue(of(SAVE_BODY));
        jest.spyOn(component, 'onSuccess');
        jest.spyOn(component, 'close');

        component.assignValues();
        component.getImpactedLocations();

        expect(component.save).toHaveBeenCalled();
        expect(component.onSuccess).toHaveBeenCalled();
        expect(component.close).toHaveBeenCalled();
    });

    it('should send empty adjustment reason when reason is cleared', () => {
        const getImpactedLocationsSpy = jest.spyOn(organicGrowthOverviewService, 'getImpactedLocations').mockReturnValue(of({
            needsConfirmation: false,
            locations: []
        }));
        jest.spyOn(component, 'save').mockReturnValue(of(SAVE_BODY));

        component.assignValues();
        component.ogFormControl.ogScope.setValue(ORGANIC_GROWTH_SCOPES.IN_SCOPE);
        component.ogFormControl.adjustmentReason.setValue(null);
        component.getImpactedLocations();

        expect(getImpactedLocationsSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                id: ID,
                newAdjustmentReason: '',
                newScope: true
            })
        );
    });

    it('should open confirmation dialog and save on confirm with selected impacted location ids', () => {
        const dialogRef = {
            afterClosed: () => of({
                action: ORGANIC_GROWTH_DIALOG_ACTIONS.CONFIRM,
                impactedLocationIds: [1598]
            })
        };
        jest.spyOn(organicGrowthOverviewService, 'getImpactedLocations').mockReturnValue(of(IMPACTED_LOCATIONS_RESPONSE));
        const openSpy = jest.spyOn(mockDialog, 'open').mockReturnValue(dialogRef as any);
        jest.spyOn(component, 'save').mockReturnValue(of(SAVE_BODY));

        component.assignValues();
        component.getImpactedLocations();

        expect(openSpy).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
            data: { locations: IMPACTED_LOCATIONS_RESPONSE.locations }
        }));
        expect(component.save).toHaveBeenCalledWith([1598]);
    });

    it('should not save if confirmation dialog is cancelled', () => {
        const dialogRef = {
            afterClosed: () => of(false)
        };
        jest.spyOn(organicGrowthOverviewService, 'getImpactedLocations').mockReturnValue(of(IMPACTED_LOCATIONS_RESPONSE));
        jest.spyOn(mockDialog, 'open').mockReturnValue(dialogRef as any);
        jest.spyOn(component, 'save').mockReturnValue(of(SAVE_BODY));

        component.assignValues();
        component.getImpactedLocations();

        expect(component.save).not.toHaveBeenCalled();
    });

    it('should clear adjustment reason when clicking close from field', () => {
        const clearAdjustmentReasonSpy: jest.SpyInstance = jest.spyOn(component, 'clearAdjustmentReason');

        component.assignValues();
        component.isPanelInEditMode = true;
        fixture.detectChanges();
        const clearButton: HTMLButtonElement = fixture.nativeElement.querySelector('#clearAdjustmentReasonBtn');
        clearButton.click();

        expect(clearAdjustmentReasonSpy).toHaveBeenCalled();
        expect(component.ogFormControl.adjustmentReason).toBeDefined();
        expect(component.ogFormControl.adjustmentReason.value).toBeNull();
    });

    it('should copy the globalShopCode to clipboard and show the tooltip message', () => {
        const globalCode = '12345';
        component.organicGrowthData = {
            location: {
                globalShopCode: globalCode,
                locationId: 0
            }
        };
        component.isPanelInEditMode = false;
        component.copyToClipboard(globalCode);
        expect(clipboardServiceMock.copy).toHaveBeenCalledWith(globalCode);
        expect(component.hasBeenCopied).toBe(true);
        jest.advanceTimersByTime(1500);
        expect(component.hasBeenCopied).toBe(true);
    });

    it('should display the fa-icon when the conditions are met', () => {
        component.organicGrowthData = {
            location: {
                globalShopCode: '123456',
                locationId: 0
            }
        };
        component.isPanelInEditMode = false;
        fixture.detectChanges();
        const faIcon = fixture.debugElement.query(By.css('fa-icon'));
        expect(faIcon).toBeTruthy();
        expect(faIcon.nativeElement.style.display).not.toBe('none');
    });

    it('should not display the fa-icon when the conditions are not met', () => {
        component.organicGrowthData = null;
        component.isPanelInEditMode = true;
        fixture.detectChanges();
        const faIcon = fixture.debugElement.query(By.css('fa-icon'));
        expect(faIcon).toBeNull();
    });

    it('should set value if closed with reason', () => {
        const reason: IReason = {id: 1, adjustmentReasonCode: 'code', adjustmentReasonDescription: 'desc', direction: ReasonDirection.GROUP};
        const dialogRef = {
            afterClosed: () => of(reason)
        };
        component.reasons = [reason];

        mockDialog.open.mockReturnValue(dialogRef);
        component.openReasonsDialog();

        expect(mockDialog.open).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
            data: { reasons: [reason] }
        }));
        expect(component?.ogForm?.get('adjustmentReason')?.value).toBe(reason);
    });

    it('should not set value if closed with no value', () => {
        const dialogRef = {
            afterClosed: () => of(null)
        };
        component.reasons = [REASON];

        mockDialog.open.mockReturnValue(dialogRef);
        component.openReasonsDialog();
        expect(component?.ogForm?.get('adjustmentReason')?.value).toBe('');
    });

    it('should fetch history before opening the history dialog', () => {
        jest.spyOn(organicGrowthOverviewService, 'getHistory').mockReturnValue(of(HISTORY_RESPONSE));

        component.openHistoryPopUp('ogComments', 'OG Comments', ID);

        expect(organicGrowthOverviewService.getHistory).toHaveBeenCalledWith({
            fieldName: 'ogComments',
            ogId: ID
        });
        expect(mockDialog.open).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
            data: {
                selectedField: 'ogComments',
                label: 'OG Comments',
                ogId: ID,
                history: HISTORY_RESPONSE
            },
            width: '700px'
        }));
    });
});