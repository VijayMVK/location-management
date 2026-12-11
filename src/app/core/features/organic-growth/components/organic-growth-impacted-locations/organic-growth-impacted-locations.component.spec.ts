import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { IOrganicGrowthInclusionChange } from 'app/shared/models/organic-growth-general-info.model';
import { OrganicGrowthImpactedLocationsComponent } from './organic-growth-impacted-locations.component';

describe('OrganicGrowthImpactedLocationsComponent', () => {
    let component: OrganicGrowthImpactedLocationsComponent;
    let fixture: ComponentFixture<OrganicGrowthImpactedLocationsComponent>;

    const locations = [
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
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [OrganicGrowthImpactedLocationsComponent, NoopAnimationsModule]
        }).compileComponents();

        fixture = TestBed.createComponent(OrganicGrowthImpactedLocationsComponent);
        component = fixture.componentInstance;
        fixture.componentRef.setInput('locations', locations);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should separate current and impacted locations', () => {
        expect(component.currentLocations()).toHaveLength(1);
        expect(component.impactedLocations()).toHaveLength(2);
    });

    it('should render Terminal, Group, and Company column headers', () => {
        const headers = fixture.nativeElement.querySelectorAll('.header-row th');
        const headerTexts = Array.from(headers).map((header: Element) => header.textContent?.trim());

        expect(headerTexts).toEqual([
            '',
            'Status',
            'Global Store Code',
            'Local Store Code',
            'Location Description',
            'Terminal',
            'Group',
            'Company',
            'Current OG Scope',
            'Current Adjustment Reason',
            'New OG Scope',
            'New Adjustment Reason'
        ]);
    });

    it('should render column values for current and impacted rows', () => {
        const tableText = fixture.nativeElement.textContent;

        expect(tableText).toContain('CZM - Main Terminal');
        expect(tableText).toContain('Dufry');
        expect(tableText).toContain('CEI Mexico');
        expect(tableText).toContain('Dufry Mexico SA de CV');
        expect(tableText).toContain('890S179-Cozumel Tgli Df new');
    });

    it('should render include checkboxes only on impacted rows', () => {
        const checkboxes = fixture.debugElement.queryAll(By.css('mat-checkbox'));
        const currentRowIncludeCell = fixture.nativeElement.querySelector('.current-row .include-cell');

        expect(checkboxes).toHaveLength(3);
        expect(currentRowIncludeCell?.querySelector('mat-checkbox')).toBeNull();
    });

    it('should default include checkboxes to checked when no inclusion map is provided', () => {
        const checkboxes = fixture.debugElement.queryAll(By.css('mat-checkbox input'));

        checkboxes.forEach(checkbox => {
            expect(checkbox.nativeElement.checked).toBe(true);
        });
    });

    it('should reflect includedByLocationId state in impacted rows', () => {
        fixture.componentRef.setInput('includedByLocationId', { 1598: false, 1599: true });
        fixture.detectChanges();

        const rows = component.impactedLocations();

        expect(rows.find(row => row.locationId === 1598)?.included).toBe(false);
        expect(rows.find(row => row.locationId === 1599)?.included).toBe(true);
    });

    it('should keep other impacted rows checked when one checkbox is toggled off', () => {
        const impactedCheckbox = fixture.debugElement.queryAll(By.css('mat-checkbox'))[1];
        impactedCheckbox.triggerEventHandler('change', { checked: false });
        fixture.componentRef.setInput('includedByLocationId', { 1598: false, 1599: true });
        fixture.detectChanges();

        const rows = component.impactedLocations();

        expect(rows.find(row => row.locationId === 1598)?.included).toBe(false);
        expect(rows.find(row => row.locationId === 1599)?.included).toBe(true);
    });

    it('should build impacted rows with locationId and default included state', () => {
        const rows = component.impactedLocations();

        expect(rows).toEqual([
            expect.objectContaining({ locationId: 1598, included: true, locationDescription: '890S179-Cozumel Tgli Df new' }),
            expect.objectContaining({ locationId: 1599, included: true, locationDescription: 'Impacted location 2' })
        ]);
    });

    it('should emit inclusionChange from checkbox interaction', () => {
        const emitted: IOrganicGrowthInclusionChange[] = [];
        component.inclusionChange.subscribe(event => emitted.push(event));

        const impactedCheckbox = fixture.debugElement.queryAll(By.css('mat-checkbox'))[1];
        impactedCheckbox.triggerEventHandler('change', { checked: false });

        expect(emitted).toEqual([{ locationId: 1598, included: false }]);
    });

    it('should compute allImpactedIncluded based on impacted row inclusion states', () => {
        expect(component.allImpactedIncluded()).toBe(true);

        fixture.componentRef.setInput('includedByLocationId', { 1598: false, 1599: true });
        fixture.detectChanges();

        expect(component.allImpactedIncluded()).toBe(false);
    });

    it('should compute someImpactedIncluded for mixed inclusion states', () => {
        expect(component.someImpactedIncluded()).toBe(false);

        fixture.componentRef.setInput('includedByLocationId', { 1598: false, 1599: true });
        fixture.detectChanges();

        expect(component.someImpactedIncluded()).toBe(true);
    });

    it('should emit only changed locations when include-all is toggled', () => {
        const emitted: IOrganicGrowthInclusionChange[] = [];
        component.inclusionChange.subscribe(event => emitted.push(event));

        fixture.componentRef.setInput('includedByLocationId', { 1598: false, 1599: true });
        fixture.detectChanges();

        component.onIncludeAllImpactedChange(true);

        expect(emitted).toEqual([{ locationId: 1598, included: true }]);
    });
});
