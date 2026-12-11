import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementViewBrandsDialogComponent } from './location-management-view-brands-dialog.component';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { IViewBrandsDialogData, viewBrandsField } from 'app/shared/models/view-brands-dialog-data.model';
import { FB_MULTI_BRAND_TABLE_COLUMNS, MULTI_BRAND_TABLE_COLUMNS } from 'app/shared/constants/location-management-view-brands-table-columns.constants';
import { of } from 'rxjs';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { IExternalBrandsByIdsResponseType, IFbBrandByIdsResponseType } from 'app/shared/models/location-management-response-models';
import { LocationManagementFieldsOptionsService } from '../../../services/location-management-fields-options.service';
import { IBrand } from 'app/shared/models/brand.model';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LOCATION_OPERATIONAL_DETAILS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-operational-details-section';

describe('LocationManagementViewBrandsDialogComponent', () => {
    let component: LocationManagementViewBrandsDialogComponent;
    let fixture: ComponentFixture<LocationManagementViewBrandsDialogComponent>;
    let locationManagementAddEditService: LocationManagementAddEditService;
    let locationManagementFieldsOptionsService: LocationManagementFieldsOptionsService;

    const BRANDS: IBrand[] = [
        { id: 1, code: 'b1', description: 'brand1' },
        { id: 2, code: 'b2', description: 'brand2' }
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ LocationManagementViewBrandsDialogComponent ],
            providers: [provideHttpClient(), provideHttpClientTesting(), { provide: MAT_DIALOG_DATA, useValue: {} }],
            
        })
        .compileComponents();
    });

    describe('External Retail Multibrand Field', () => {
        const EXTERNAL_RETAIL_MULTIBRAND_DIALOG_DATA: IViewBrandsDialogData = {
            brandIds: [1,2],
            field: LOCATION_OPERATIONAL_DETAILS_SECTION.fields?.find(f => f.field === viewBrandsField.multiBrand)
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: EXTERNAL_RETAIL_MULTIBRAND_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementViewBrandsDialogComponent);
            component = fixture.componentInstance;
            locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
            component.ngOnInit();
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });

        it('Should set columns accordingly onInit', () => {
            expect(component.brandsTableColumns).toBe(MULTI_BRAND_TABLE_COLUMNS);
        });

        it('Should get data according to fieldName', () => {
            const externalBrandsResponse: IExternalBrandsByIdsResponseType = {brands: BRANDS, totalNumberOfBrands: 100};
            const httpResponse :HttpResponse<IExternalBrandsByIdsResponseType> = new HttpResponse({body: externalBrandsResponse});
            const getBrandsByIdsSpy: jest.SpyInstance = jest.spyOn(locationManagementAddEditService, 'getBrandsByIds').mockReturnValue(of(httpResponse));

            component.ngOnInit();

            expect(getBrandsByIdsSpy).toHaveBeenCalled();
            expect(component.tableRows.length).toEqual(externalBrandsResponse.brands.length);
            expect(component.totalRecords).toEqual(externalBrandsResponse.brands.length);
        });

        it('Should keep brand name plain and expose brandRegion as its own column value', () => {
            const brandsWithRegion: IBrand[] = [
                {
                    id: 1,
                    code: 'b1',
                    description: 'brand1',
                    displayBrand: 'brand1',
                    brandRegion: 'Global',
                },
            ];
            const httpResponse = new HttpResponse({
                body: { brands: brandsWithRegion, totalNumberOfBrands: 1 },
            });
            jest.spyOn(locationManagementAddEditService, 'getBrandsByIds').mockReturnValue(of(httpResponse));

            component.ngOnInit();

            expect(component.brandsTableColumns.some(col => col.field === 'brandRegion')).toBe(true);
            expect(component.tableRows[0].description).toBe('brand1');
            expect(component.tableRows[0].brandRegion).toBe('Global');
        });
    });


    describe('External F&B Multibrand Field', () => {
        const EXTERNAL_FB_MULTIBRAND_DIALOG_DATA: IViewBrandsDialogData = {
            brandIds: [1,2],
            field: LOCATION_OPERATIONAL_DETAILS_SECTION.fields?.find(f => f.field === viewBrandsField.fbMultiBrand)
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: EXTERNAL_FB_MULTIBRAND_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementViewBrandsDialogComponent);
            component = fixture.componentInstance;
            locationManagementFieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
            component.ngOnInit();
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });

        it('Should set columns accordingly onInit', () => {
            expect(component.brandsTableColumns).toBe(FB_MULTI_BRAND_TABLE_COLUMNS);
        });

        it('Should get data according to fieldName', () => {
            const fbBrandsResponseType: IFbBrandByIdsResponseType = {externalFbMultiBrands: BRANDS, totalNumberOfBrands: 100};
            const httpResponse :HttpResponse<IFbBrandByIdsResponseType> = new HttpResponse({body: fbBrandsResponseType});
            const getFbMultiBrandsByIdsSpy: jest.SpyInstance = jest.spyOn(locationManagementFieldsOptionsService, 'getFbBrandsByIds').mockReturnValue(of(httpResponse));

            component.ngOnInit();

            expect(getFbMultiBrandsByIdsSpy).toHaveBeenCalled();
            expect(component.tableRows.length).toEqual(fbBrandsResponseType.externalFbMultiBrands.length);
            expect(component.totalRecords).toEqual(fbBrandsResponseType.externalFbMultiBrands.length);
        });

        it('Should expose brandRegion without a Brand Name column', () => {
            const brandsWithRegion: IBrand[] = [
                {
                    id: 1,
                    code: 'fb1',
                    description: 'Coffee',
                    displayBrand: 'Coffee',
                    brandRegion: 'Switzerland',
                },
            ];
            const httpResponse = new HttpResponse({
                body: { externalFbMultiBrands: brandsWithRegion, totalNumberOfBrands: 1 },
            });
            jest.spyOn(locationManagementFieldsOptionsService, 'getFbBrandsByIds').mockReturnValue(of(httpResponse));

            component.ngOnInit();

            expect(component.brandsTableColumns.some(col => col.header === 'Brand Name')).toBe(false);
            expect(component.tableRows[0].code).toBe('fb1');
            expect(component.tableRows[0].brandRegion).toBe('Switzerland');
        });

    });


    describe('Dummy Field & Independent Methods', () => {
        const DUMMY_DIALOG_DATA: IViewBrandsDialogData = {
            brandIds: [],
            field: {label: 'Dummy', field: 'dummy'}
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: DUMMY_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementViewBrandsDialogComponent);
            component = fixture.componentInstance;
            component.ngOnInit();
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });
    });

});