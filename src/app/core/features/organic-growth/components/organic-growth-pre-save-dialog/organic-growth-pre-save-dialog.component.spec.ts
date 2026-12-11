import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { OrganicGrowthPreSaveDialogComponent } from './organic-growth-pre-save-dialog.component';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';
import { OrganicGrowthImpactedLocationsComponent } from '../organic-growth-impacted-locations/organic-growth-impacted-locations.component';
import { ORGANIC_GROWTH_DIALOG_ACTIONS } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';

describe('OrganicGrowthPreSaveDialogComponent', () => {
    let component: OrganicGrowthPreSaveDialogComponent;
    let fixture: ComponentFixture<OrganicGrowthPreSaveDialogComponent>;
    const matDialogRefMock = {
        close: jest.fn()
    };

    const dialogData = {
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
            },
            {
                locationId: 1599,
                current: false,
                globalStoreCode: 'DFXMEX0020022',
                localStoreCode: 'MXT888',
                locationDescription: 'Impacted location 2',
                terminal: 'CZM - Main Terminal',
                group: 'Dufry',
                company: 'Dufry Mexico SA de CV',
                ogScope: true,
                newOgScope: false,
                newAdjustmentReason: 'Grp: Other last year'
            }
        ]
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [OrganicGrowthPreSaveDialogComponent, FontAwesomeModule, NoopAnimationsModule],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: dialogData },
                { provide: MatDialogRef, useValue: matDialogRefMock }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faCheck);

        fixture = TestBed.createComponent(OrganicGrowthPreSaveDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should receive locations data', () => {
        expect(component.data.locations).toEqual(dialogData.locations);
    });

    it('should initialize inclusion map for impacted locations only', () => {
        expect(component.includedByLocationId).toEqual({
            1598: true,
            1599: true
        });
    });

    it('should pass inclusion map to impacted locations table', () => {
        const impactedLocationsComponent = fixture.debugElement.query(
            By.directive(OrganicGrowthImpactedLocationsComponent)
        ).componentInstance as OrganicGrowthImpactedLocationsComponent;

        expect(impactedLocationsComponent.includedByLocationId()).toEqual({
            1598: true,
            1599: true
        });
    });

    it('should update inclusion map when inclusionChange is emitted', () => {
        component.onInclusionChange({ locationId: 1598, included: false });

        expect(component.includedByLocationId).toEqual({
            1598: false,
            1599: true
        });
    });

    it('should keep other impacted locations included when one is excluded', () => {
        const impactedLocationsComponent = fixture.debugElement.query(
            By.directive(OrganicGrowthImpactedLocationsComponent)
        ).componentInstance as OrganicGrowthImpactedLocationsComponent;

        component.onInclusionChange({ locationId: 1598, included: false });
        fixture.detectChanges();

        expect(component.includedByLocationId).toEqual({
            1598: false,
            1599: true
        });

        const rows = impactedLocationsComponent.impactedLocations();

        expect(rows.find(row => row.locationId === 1598)?.included).toBe(false);
        expect(rows.find(row => row.locationId === 1599)?.included).toBe(true);
    });

    it('should close dialog with selected impacted location ids on confirm', () => {
        component.confirm();

        expect(matDialogRefMock.close).toHaveBeenCalledWith({
            action: ORGANIC_GROWTH_DIALOG_ACTIONS.CONFIRM,
            impactedLocationIds: [1598, 1599]
        });
    });

    it('should close dialog with only included impacted location ids on confirm', () => {
        component.onInclusionChange({ locationId: 1598, included: false });

        component.confirm();

        expect(matDialogRefMock.close).toHaveBeenCalledWith({
            action: ORGANIC_GROWTH_DIALOG_ACTIONS.CONFIRM,
            impactedLocationIds: [1599]
        });
    });
});
