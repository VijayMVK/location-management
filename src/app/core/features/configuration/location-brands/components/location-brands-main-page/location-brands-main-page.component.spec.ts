import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { SelectionService } from 'app/shared/services/selection.service';
import { of } from 'rxjs';
import { LocationBrandDataService } from '../../services/location-brand-data.service';
import { LocationBrandService } from '../../services/location-brand.service';
import { LocationBrandsMainPageComponent } from './location-brands-main-page.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationBrandsMainPageComponent', () => {
    let component: LocationBrandsMainPageComponent;
    let fixture: ComponentFixture<LocationBrandsMainPageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LocationBrandsMainPageComponent, MatDialogModule, NoopAnimationsModule],
            providers: [
                SelectionService,
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                LocationBrandDataService,
                LocationBrandService,
                {
                    provide: GenericDataService,
                    useExisting: LocationBrandDataService,
                },
                {
                    provide: ConfigurationPermissionsService,
                    useValue: {
                        isHiddenForMostPermissiveRole: jest.fn().mockReturnValue(false),
                    },
                },
            ],
           schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();

        const iconLibrary = TestBed.inject(FaIconLibrary);
        iconLibrary.addIconPacks(fas);

        // Keep the real data service instance, but patch GenericDataService-shaped methods
        // expected by GeneralSearchComponent.
        const locationBrandDataService = TestBed.inject(LocationBrandDataService) as LocationBrandDataService & {
            getCurrentKpiStatusList?: jest.Mock;
            getCurrentSearch?: jest.Mock;
        };
        locationBrandDataService.getCurrentKpiStatusList = jest.fn().mockReturnValue(of([]));
        jest.spyOn(locationBrandDataService, 'getCurrentSearch').mockImplementationOnce(() => of('') as any);

        fixture = TestBed.createComponent(LocationBrandsMainPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should expose location-brands table params storage key', () => {
        expect(component.LOCATION_SESSION_STORAGE).toBe(LOCATION_SESSION_STORAGE);
        expect(component.LOCATION_SESSION_STORAGE.LOCATION_BRANDS_TABLE_PARAMS).toBe(
            LOCATION_SESSION_STORAGE.LOCATION_BRANDS_TABLE_PARAMS,
        );
    });

    it('should pass location-brands table params to general search', () => {
        const generalSearch = fixture.debugElement.query(By.directive(GeneralSearchComponent));

        expect(generalSearch).toBeTruthy();
        expect(generalSearch.componentInstance.tableParams()).toBe(
            LOCATION_SESSION_STORAGE.LOCATION_BRANDS_TABLE_PARAMS,
        );
    });
});
