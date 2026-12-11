import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizePropertiesEditModeComponent } from './location-size-properties-edit-mode.component';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { HelperService } from 'app/core/services/helper.service';
import { ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RemoveSpacesPipe } from 'app/shared/pipes/remove-spaces.pipe';
import { GetTooltipPipe } from 'app/shared/pipes/get-tooltip.pipe';
import { IsShopSizeDisabledPipe } from 'app/shared/pipes/is-shop-size-disabled.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';

describe('LocationSizePropertiesEditModeComponent', () => {
    let component: LocationSizePropertiesEditModeComponent;
    let fixture: ComponentFixture<LocationSizePropertiesEditModeComponent>;

    const mockPermissionsService = { canEdit: jest.fn() };
    const mockHelperService = { format: jest.fn() };

    const mockProperty: ILocationSizeValue = {
        id: 1,
        property: { id: 101, name: 'Test Property', type: 'Category' },
        propertyValue: 10,
        focused: false
    } as any;

    const mockLocationData: ILocationSqmInfo = {
        sizeValues: [mockProperty]
    } as any;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                FormsModule,
                MatTooltipModule,
                MatFormFieldModule,
                MatInputModule,
                NoopAnimationsModule,
                LocationSizePropertiesEditModeComponent,
                RemoveSpacesPipe,
                GetTooltipPipe,
                IsShopSizeDisabledPipe,
                UnitSymbolPipe
            ],
            providers: [
                { provide: LocationManagementPermissionsService, useValue: mockPermissionsService },
                { provide: HelperService, useValue: mockHelperService },
                LocationSizeOverviewEditableInputService
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizePropertiesEditModeComponent);
        component = fixture.componentInstance;
        component.properties = [mockProperty];
        component.locationSqmData = mockLocationData;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });



});
