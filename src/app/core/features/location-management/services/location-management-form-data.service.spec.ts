import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementAddEditService } from './location-management-add-edit.service';
import { of, throwError, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { LocationManagementFieldsOptionsService } from './location-management-fields-options.service';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { TestBed } from '@angular/core/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { NOT_APPLICABLE } from 'app/shared/constants/location-management-general.constants';
import { GENERAL_SHOP_TYPES, LOCATION_TYPES, TAXATION_TYPE } from 'app/shared/constants/location-management-form.constants';
import { LocationManagementFormDataService } from './location-management-form-data.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IGlobalShopCode } from 'app/shared/models/mis-code.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LocationManagementFormService } from './location-management-form.service';
import { ICompanyForLocation } from 'app/shared/models/company-for-location.model';
import { IRegion } from 'app/shared/models/region.model';
import { LOCATION_STATUS_FIELD } from '../costants/location-management-form-sections/location-schedule-section';


describe('LocationManagementFormDataService', () => {
    let helperService: HelperService;
    let fieldsOptionsService: LocationManagementFieldsOptionsService;
    let visibilityService: LocationManagementVisibilityService;
    let formData: LocationManagementFormDataService;
    let locationManagementAddEditService: LocationManagementAddEditService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                LocationManagementAddEditService,
                HelperService,
                LocationManagementFieldsOptionsService,
                LocationManagementVisibilityService
            ],
            
        });

        helperService = TestBed.inject(HelperService);
        fieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
        visibilityService = TestBed.inject(LocationManagementVisibilityService);
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);

        formData = TestBed.inject(LocationManagementFormDataService);
    });

    it('should create an instance', () => {
        expect(formData).toBeTruthy();
    });

    it('should load initial data and call loadFieldsByAirport if airport is present', () => {
        const reqData = { airport: { id: 1 }, company: {}, country: {}, branch: {}, locationType: {}, salesType: {}, channel: {}, locationStatus: {}, shopType: {}, financialShopType: {} } as any;
        const loadFieldsByAirportSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByAirport').mockImplementation(() => { });
        const loadCompaniesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadCompanies').mockImplementation(() => { });
        const loadCurrenciesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadCurrencies').mockImplementation(() => { });
        const loadCategoriesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadCategories').mockImplementation(() => { });
        jest.spyOn(formData, 'loadFieldsByCompany').mockImplementation(() => { });
        const loadFieldsByCountrySpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByCountry').mockImplementation(() => { });
        const loadFieldsByBranchSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByBranch').mockImplementation(() => { });
        const loadFieldsByLocationTypeSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByLocationType').mockImplementation(() => { });
        const loadFieldsBySalesTypeSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsBySalesType').mockImplementation(() => { });
        const loadChannelsSpy: jest.SpyInstance = jest.spyOn(formData, 'loadChannels').mockImplementation(() => { });
        const loadLocationStatusesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadLocationStatuses').mockImplementation(() => { });
        const loadShopTypesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadShopTypes').mockImplementation(() => { });
        const loadFinancialShopTypesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFinancialShopTypes').mockImplementation(() => { });

        formData.loadInitialData(reqData);

        expect(loadCompaniesSpy).toHaveBeenCalledWith(reqData);
        expect(loadCurrenciesSpy).toHaveBeenCalled();
        expect(loadCategoriesSpy).toHaveBeenCalled();
        expect(loadFieldsByCountrySpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsByAirportSpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsByBranchSpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsByLocationTypeSpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsBySalesTypeSpy).toHaveBeenCalledWith(reqData);
        expect(loadChannelsSpy).toHaveBeenCalledWith(reqData, '');
        expect(loadLocationStatusesSpy).toHaveBeenCalledWith('');
        expect(loadShopTypesSpy).toHaveBeenCalledWith(reqData, '');
        expect(loadFinancialShopTypesSpy).toHaveBeenCalledWith(reqData, '');
    });

    it('should load fields by location type', () => {
        const reqData = { locationType: 'LT1' } as any;
        const loadTerminalPassengerTypesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadTerminalPassengerTypes').mockImplementation(() => { });
        const loadLocationBrandsSpy: jest.SpyInstance = jest.spyOn(formData, 'loadLocationBrands').mockImplementation(() => { });

        formData.loadFieldsByLocationType(reqData);

        expect(loadTerminalPassengerTypesSpy).toHaveBeenCalledWith(reqData, '');
        expect(loadLocationBrandsSpy).toHaveBeenCalledWith(reqData, '');
    });

    it('should load location types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getLocationTypes').mockReturnValue(of(new HttpResponse({ body: ['LT1', 'LT2'] })));

        formData.loadLocationTypes(query);

        expect(fieldsOptionsService.getLocationTypes).toHaveBeenCalledWith({ query });
        expect(formData.locationTypes).toEqual(['LT1', 'LT2']);
    });

    it('should load location statuses', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getLocationStatuses').mockReturnValue(of(new HttpResponse({ body: [{ code: 'LS1', description: 'Location Status 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadLocationStatuses(query);

        expect(fieldsOptionsService.getLocationStatuses).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'LS1', description: 'Location Status 1' }], ['code', 'description']);
        expect(formData.locationStatuses).toEqual([{ code: 'LS1', description: 'Location Status 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: LOCATION_STATUS_FIELD, value: query });
    });

    it('should load sales types', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'LT1' }) } as any;

        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSalesTypes').mockReturnValue(of(new HttpResponse({ body: ['ST1', 'ST2'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSalesTypes(addEditForm, query, false);

        expect(fieldsOptionsService.getSalesTypes).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(formData.salesTypes).toEqual(['ST1', 'ST2']);
    });

    it('should load channels', () => {
        const reqData = { locationType: 'LT1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getChannels').mockReturnValue(of(new HttpResponse({ body: [{ code: 'CH1', description: 'Channel 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadChannels(reqData, query);

        expect(fieldsOptionsService.getChannels).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'CH1', description: 'Channel 1' }], ['shortCode', 'code', 'description']);
        expect(formData.channels).toEqual([{ code: 'CH1', description: 'Channel 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'channel', value: query });
    });

    it('should load location brands', () => {
        const reqData = { locationType: 'LT1', businessType: 'BT1', hybridFlag: true } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getLocationBrands').mockReturnValue(of(new HttpResponse({ body: ['LB1', 'LB2'] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadLocationBrands(reqData, query);

        expect(fieldsOptionsService.getLocationBrands).toHaveBeenCalledWith({ locationType: 'LT1', businessType: 'BT1', query });
        expect(formData.locationBrands).toEqual(['LB1', 'LB2']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'locationBrand', value: query });
    });

    it('should load shop types', () => {
        const reqData = { locationType: 'LT1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ code: 'ST1', description: 'Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadShopTypes(reqData, query);

        expect(fieldsOptionsService.getShopTypes).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'ST1', description: 'Shop Type 1' }], ['code', 'description']);
        expect(formData.shopTypes).toEqual([{ code: 'ST1', description: 'Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'shopType', value: query });
    });

    it('should preselect Kitchen shop type when preselectKitchen is true and option matches by code', () => {
        const reqData = { locationType: LOCATION_TYPES.KITCHEN } as any;
        const kitchenOption = { code: GENERAL_SHOP_TYPES.KITCHEN, description: 'Kitchen', label: 'Kitchen - Kitchen' };
        jest.spyOn(fieldsOptionsService, 'getShopTypes').mockReturnValue(
            of(new HttpResponse({ body: [{ code: GENERAL_SHOP_TYPES.KITCHEN, description: 'Kitchen' }] }))
        );
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockReturnValue([kitchenOption]);

        formData.loadShopTypes(reqData, '', true);

        expect(fieldsOptionsService.getShopTypes).toHaveBeenCalledWith({
            locationType: LOCATION_TYPES.KITCHEN,
            query: ''
        });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'shopType', value: kitchenOption });
        expect(dataSubjectNextSpy).not.toHaveBeenCalledWith({ field: 'shopType', value: '' });
    });

    it('should preselect Kitchen shop type when preselectKitchen is true and option matches by label', () => {
        const reqData = { locationType: LOCATION_TYPES.KITCHEN } as any;
        const kitchenOption = { code: 'KITCHEN_CODE', description: 'Kitchen', label: GENERAL_SHOP_TYPES.KITCHEN };
        jest.spyOn(fieldsOptionsService, 'getShopTypes').mockReturnValue(
            of(new HttpResponse({ body: [{ code: 'KITCHEN_CODE', description: 'Kitchen' }] }))
        );
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockReturnValue([kitchenOption]);

        formData.loadShopTypes(reqData, '', true);

        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'shopType', value: kitchenOption });
    });

    it('should fall back to query when preselectKitchen is true but Kitchen option is missing', () => {
        const reqData = { locationType: LOCATION_TYPES.KITCHEN } as any;
        const query = '';
        jest.spyOn(fieldsOptionsService, 'getShopTypes').mockReturnValue(
            of(new HttpResponse({ body: [{ code: 'OTHER', description: 'Other' }] }))
        );
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements) => elements);

        formData.loadShopTypes(reqData, query, true);

        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'shopType', value: query });
    });

    it('should load shop grades', () => {
        const reqData = { locationType: 'LT1', salesType: 'ST1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getShopGrades').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SG1', description: 'Shop Grade 1' }] })));
        jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadShopGrades(reqData, query);

        expect(fieldsOptionsService.getShopGrades).toHaveBeenCalledWith({ locationType: 'LT1', salesType: 'ST1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SG1', description: 'Shop Grade 1' }], ['code', 'description']);
        expect(formData.shopGrades).toEqual([{ code: 'SG1', description: 'Shop Grade 1' }]);
    });

    it('should load shop grades and preselect not applicable', () => {
        const reqData = { locationType: 'LT1', salesType: 'ST1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getShopGrades').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SG1', description: 'Shop Grade 1' }, { code: NOT_APPLICABLE, description: NOT_APPLICABLE }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        formData.loadShopGrades(reqData, query, true);
        expect(formData.shopGrades).toEqual([{ code: 'SG1', description: 'Shop Grade 1' }, { code: NOT_APPLICABLE, description: NOT_APPLICABLE }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'shopGrade', value: { code: NOT_APPLICABLE, description: NOT_APPLICABLE } });
    });

    it('should load terminal passenger types', () => {
        const reqData = { locationType: 'LT1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTerminalPassengerTypes').mockReturnValue(of(new HttpResponse({ body: [{ code: 'TPT1', description: 'Terminal Passenger Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTerminalPassengerTypes(reqData, query);

        expect(fieldsOptionsService.getTerminalPassengerTypes).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'TPT1', description: 'Terminal Passenger Type 1' }], ['code', 'description']);
        expect(formData.terminalPassengerTypes).toEqual([{ code: 'TPT1', description: 'Terminal Passenger Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'terminalPassengerType', value: query });
    });

    it('should load supply chain regions', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSupplyChainRegions').mockReturnValue(of(new HttpResponse({ body: ['SCR1', 'SCR2'] })));

        formData.loadSupplyChainRegions(query);

        expect(fieldsOptionsService.getSupplyChainRegions).toHaveBeenCalledWith({ query });
        expect(formData.supplyChainRegions).toEqual(['SCR1', 'SCR2']);
    });

    it('should load business types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getBusinessTypes').mockReturnValue(of(new HttpResponse({ body: ['BT1', 'BT2'] })));

        formData.loadBusinessTypes(query);

        expect(fieldsOptionsService.getBusinessTypes).toHaveBeenCalledWith({ query });
        expect(formData.businessTypes).toEqual(['BT1', 'BT2']);
    });

    it('should load Hudson concepts', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getHudsonConcepts').mockReturnValue(of(new HttpResponse({ body: ['HC1', 'HC2'] })));

        formData.loadHudsonConcepts(query);

        expect(fieldsOptionsService.getHudsonConcepts).toHaveBeenCalledWith({ query });
        expect(formData.hudsonConcepts).toEqual(['HC1', 'HC2']);
    });

    it('should load financial shop types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadFinancialShopTypes({}, query);

        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });

    it('should load financial shop types using channel code', () => {
        const AIRPORT: ILookup = {code: 'Airport', description: 'Airport', id: 1};
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadFinancialShopTypes({ channel: AIRPORT }, query);

        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ channel: 'Airport', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });

    it('should load financial shop types using channel value', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        formData.loadFinancialShopTypes({ channel: 'Airport' as any }, query);
        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ channel: 'Airport', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });

    it('should load financial shop types using channel as string', () => {
        const AIRPORT: ILookup = {code: 'Airport', description: 'Airport', id: 1};
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadFinancialShopTypes({ channel: AIRPORT }, query);

        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ channel: 'Airport', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });


    it('should load Avolta brands', () => {
        const query = 'testQuery';
        const brands = [{ code: 'AB2', description: 'Brand 2' }, { code: 'AB1', description: 'Brand 1' }];
        jest.spyOn(fieldsOptionsService, 'getAvoltaBrands').mockReturnValue(of(new HttpResponse({ body: brands })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements.map(e => ({ ...e, label: `${e.code} - ${e.description}` })));

        formData.loadAvoltaBrands(query);

        expect(fieldsOptionsService.getAvoltaBrands).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(brands, ['code', 'description']);
        expect(formData.avoltaBrands).toEqual([
            { code: 'AB1', description: 'Brand 1', label: 'AB1 - Brand 1' },
            { code: 'AB2', description: 'Brand 2', label: 'AB2 - Brand 2' }
        ]);
    });

    it('should display Avolta brands as Display Brand - Brand Region when region is present', () => {
        const query = 'testQuery';
        const brands = [
            { code: 'AB2', description: 'Pop-up', displayBrand: 'Pop-up', brandRegion: 'Germany' },
            { code: 'AB1', description: 'Pop-up', displayBrand: 'Pop-up', brandRegion: 'Global' },
        ];
        jest.spyOn(fieldsOptionsService, 'getAvoltaBrands').mockReturnValue(of(new HttpResponse({ body: brands })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements.map(e => ({ ...e, label: `${e.code} - ${e.description}` })));

        formData.loadAvoltaBrands(query);

        expect(formData.avoltaBrands).toEqual([
            { code: 'AB2', description: 'Pop-up', displayBrand: 'Pop-up', brandRegion: 'Germany', label: 'Pop-up - Germany' },
            { code: 'AB1', description: 'Pop-up', displayBrand: 'Pop-up', brandRegion: 'Global', label: 'Pop-up - Global' },
        ]);
    });

    it('should sort Avolta brands when both compared labels are missing', () => {
        const query = 'testQuery';
        const brands = [{ code: 'AB2', description: 'Brand 2' }, { code: 'AB1', description: 'Brand 1' }];
        jest.spyOn(fieldsOptionsService, 'getAvoltaBrands').mockReturnValue(of(new HttpResponse({ body: brands })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation(elements => elements);

        formData.loadAvoltaBrands(query);

        expect(formData.avoltaBrands).toEqual(expect.arrayContaining([
            { code: 'AB1', description: 'Brand 1' },
            { code: 'AB2', description: 'Brand 2' }
        ]));
        expect(formData.avoltaBrands).toHaveLength(2);
    });

    it('should sort Avolta brands safely when a label is missing', () => {
        const query = 'testQuery';
        const brands = [{ code: 'AB2', description: 'Brand 2' }, { code: 'AB1', description: 'Brand 1' }];
        jest.spyOn(fieldsOptionsService, 'getAvoltaBrands').mockReturnValue(of(new HttpResponse({ body: brands })));
        jest.spyOn(helperService, 'addLabelToElements').mockReturnValue([
            { code: 'AB2', description: 'Brand 2', label: 'AB2 - Brand 2' },
            { code: 'AB1', description: 'Brand 1' } as ILookup
        ]);

        formData.loadAvoltaBrands(query);

        expect(fieldsOptionsService.getAvoltaBrands).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(brands, ['code', 'description']);
        expect(formData.avoltaBrands).toEqual([
            { code: 'AB1', description: 'Brand 1' },
            { code: 'AB2', description: 'Brand 2', label: 'AB2 - Brand 2' }
        ]);
    });

    it('should load ERP types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getErpTypes').mockReturnValue(of(new HttpResponse({ body: ['ERP1', 'ERP2'] })));

        formData.loadErpTypes(query);

        expect(fieldsOptionsService.getErpTypes).toHaveBeenCalledWith({ query });
        expect(formData.erpTypes).toEqual(['ERP1', 'ERP2']);
    });

    it('should load countries', () => {
        const req = { query: 'testQuery' };
        jest.spyOn(locationManagementAddEditService, 'getCountries').mockReturnValue(of([{ code: 'US', name: 'United States' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((elements, key) => elements);

        formData.loadCountries(req);

        expect(locationManagementAddEditService.getCountries).toHaveBeenCalledWith(req);
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'US', name: 'United States' }], ['code', 'name']);
        expect(helperService.createGroupsWithOptions).toHaveBeenCalledWith([{ code: 'US', name: 'United States' }], 'code');
        expect(formData.countries).toEqual([{ code: 'US', name: 'United States' }]);
    });

    it('should load security zones', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'TPT1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSecurityZones').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SZ1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSecurityZones(addEditForm, query, false);

        expect(fieldsOptionsService.getSecurityZones).toHaveBeenCalledWith({ passengerType: 'TPT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SZ1' }], ['code']);
        expect(formData.securityZones).toEqual([{ code: 'SZ1' }]);
    });

    it('should load security zones and preselect not applicable', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'TPT1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSecurityZones').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SZ1' }, { code: NOT_APPLICABLE }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');


        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSecurityZones(addEditForm, query, true);


        expect(fieldsOptionsService.getSecurityZones).toHaveBeenCalledWith({ passengerType: 'TPT1', query: query });
        expect(formData.securityZones).toEqual([{ code: 'SZ1' }, { code: NOT_APPLICABLE }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'securityZone', value: { code: NOT_APPLICABLE } });
    });

    it('should load security zones and not preselect', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'TPT1' } }) } as any;
        const query = '';
        jest.spyOn(fieldsOptionsService, 'getSecurityZones').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SZ1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        formData.loadSecurityZones(addEditForm, query, false);
        expect(fieldsOptionsService.getSecurityZones).toHaveBeenCalledWith({ passengerType: 'TPT1', query: query });
        expect(formData.securityZones).toEqual([{ code: 'SZ1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'securityZone', value: query });
    });

    it('should load schengen options', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'R1', name: 'Region1' } }) } as any;
        const query = 'testQuery';

        jest.spyOn(fieldsOptionsService, 'getSchengenOptions').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SO1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSchengenOptions(addEditForm, query, false);

        expect(fieldsOptionsService.getSchengenOptions).toHaveBeenCalledWith({ region: 'R1 - Region1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SO1' }], ['code']);
        expect(formData.schengenOptions).toEqual([{ code: 'SO1' }]);
    });

    it('should load schengen options and preselect not applicable', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'R1', name: 'Region1' } }) } as any;
        const query = 'testQuery';

        jest.spyOn(fieldsOptionsService, 'getSchengenOptions').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SO1' }, { code: NOT_APPLICABLE }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');


        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSchengenOptions(addEditForm, query, true);

        expect(fieldsOptionsService.getSchengenOptions).toHaveBeenCalledWith({ region: 'R1 - Region1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SO1' }, { code: NOT_APPLICABLE }], ['code']);
        expect(formData.schengenOptions).toEqual([{ code: 'SO1' }, { code: NOT_APPLICABLE }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'schengen', value: { code: NOT_APPLICABLE } });

    });
    it('should load service formats', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'ST1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getServiceFormats').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SF1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadServiceFormats(addEditForm, query);

        expect(fieldsOptionsService.getServiceFormats).toHaveBeenCalledWith({ shopType: 'ST1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SF1' }], ['code', 'description']);
        expect(formData.serviceFormats).toEqual([{ code: 'SF1' }]);
    });

    it('should load kitchen concepts', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'KT1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getKitchenConcepts').mockReturnValue(of(new HttpResponse({ body: [{ code: 'KC1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadKitchenConcepts(addEditForm, query);

        expect(fieldsOptionsService.getKitchenConcepts).toHaveBeenCalledWith({ shopType: 'KT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'KC1' }], ['code', 'description']);
        expect(formData.kitchenConcepts).toEqual([{ code: 'KC1' }]);
    });

    it('should load POS technologies', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getPosTechnologies').mockReturnValue(of(new HttpResponse({ body: ['PT1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadPosTechnologies(query);

        expect(fieldsOptionsService.getPosTechnologies).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(['PT1'], ['code']);
        expect(formData.posTechnologies).toEqual(['PT1']);
    });

    it('should load hybrid types', () => {
        const query = 'testQuery';
        const mockResponse = [{ code: 'BTL2-1' }];
        jest.spyOn(fieldsOptionsService, 'getHybridTypes').mockReturnValue(of(new HttpResponse({ body: mockResponse })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        const dataSubjectNextSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadHybridTypes(true, query);

        expect(fieldsOptionsService.getHybridTypes).toHaveBeenCalledWith({ hybridFlag: true, query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(formData.hybridTypes).toEqual(mockResponse);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'hybridType', value: query });
    });

    it('should load POS tech types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getPosTechTypes').mockReturnValue(of(new HttpResponse({ body: ['PTT1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadPosTechTypes(query);

        expect(fieldsOptionsService.getPosTechTypes).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(['PTT1'], ['code']);
        expect(formData.posTechTypes).toEqual(['PTT1']);
    });

    it('should load Avolta FB brands', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        const brands = [{ code: 'AFB1', description: 'FB Brand 1' }];
        jest.spyOn(fieldsOptionsService, 'getAvoltaFbBrands').mockReturnValue(of(new HttpResponse({ body: brands })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements.map(e => ({ ...e, label: `${e.code} - ${e.description}` })));

        formData.loadAvoltaFbBrands(addEditForm, query);

        expect(fieldsOptionsService.getAvoltaFbBrands).toHaveBeenCalledWith({ locationBrand: 'Brand1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(brands, ['code', 'description']);
        expect(formData.avoltaFbBrands).toEqual([{ code: 'AFB1', description: 'FB Brand 1', label: 'AFB1 - FB Brand 1' }]);
    });

    it('should sort Avolta FB brands when both compared labels are missing', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        const brands = [
            { code: 'AFB2', description: 'FB Brand 2' },
            { code: 'AFB1', description: 'FB Brand 1' }
        ];
        jest.spyOn(fieldsOptionsService, 'getAvoltaFbBrands').mockReturnValue(of(new HttpResponse({ body: brands })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation(elements => elements);

        formData.loadAvoltaFbBrands(addEditForm, query);

        expect(formData.avoltaFbBrands).toEqual(expect.arrayContaining([
            { code: 'AFB1', description: 'FB Brand 1' },
            { code: 'AFB2', description: 'FB Brand 2' }
        ]));
        expect(formData.avoltaFbBrands).toHaveLength(2);
    });

    it('should display Avolta FB brands as Display Brand - Brand Region when region is present', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        const brands = [{ code: 'AFB1', description: 'Boutique', displayBrand: 'Boutique', brandRegion: 'Switzerland' }];
        jest.spyOn(fieldsOptionsService, 'getAvoltaFbBrands').mockReturnValue(of(new HttpResponse({ body: brands })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements.map(e => ({ ...e, label: `${e.code} - ${e.description}` })));

        formData.loadAvoltaFbBrands(addEditForm, query);

        expect(formData.avoltaFbBrands).toEqual([
            { code: 'AFB1', description: 'Boutique', displayBrand: 'Boutique', brandRegion: 'Switzerland', label: 'Boutique - Switzerland' }
        ]);
    });

    it('should strip ampersands from location brand and sort Avolta FB brands in subscribe next', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand&One' }) } as any;
        const query = 'testQuery';
        const brands = [
            { code: 'AFB2', description: 'FB Brand 2' },
            { code: 'AFB1', description: 'FB Brand 1' }
        ];
        jest.spyOn(fieldsOptionsService, 'getAvoltaFbBrands').mockReturnValue(of(new HttpResponse({ body: brands })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) =>
            elements.map(element => ({ ...element, label: `${element.code} - ${element.description}` }))
        );

        formData.loadAvoltaFbBrands(addEditForm, query);

        expect(fieldsOptionsService.getAvoltaFbBrands).toHaveBeenCalledWith({ locationBrand: 'BrandOne', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(brands, ['code', 'description']);
        expect(formData.avoltaFbBrands).toEqual([
            { code: 'AFB1', description: 'FB Brand 1', label: 'AFB1 - FB Brand 1' },
            { code: 'AFB2', description: 'FB Brand 2', label: 'AFB2 - FB Brand 2' }
        ]);
    });

    it('should load FB Mono brands', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(of(new HttpResponse({ body: ['FMB1'] })));

        formData.loadFbMonoBrands(addEditForm, query);

        expect(fieldsOptionsService.getFbMonoBrands).toHaveBeenCalledWith({ locationBrand: 'Brand1', query });
        expect(formData.fbMonoBrands).toEqual(['FMB1']);
    });

    it('should keep legacy string FB Mono brands unchanged with the real label helper', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        const addLabelSpy = jest.spyOn(helperService, 'addLabelToElements');
        jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(of(new HttpResponse({ body: ['FMB1', 'FMB2'] })));

        formData.loadFbMonoBrands(addEditForm, query);

        expect(addLabelSpy).not.toHaveBeenCalled();
        expect(formData.fbMonoBrands).toEqual(['FMB1', 'FMB2']);
    });

    it('should display configured FB Mono brands as Display Brand - Brand Region', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        const brands = [{
            id: 1,
            code: 'FMB1',
            description: 'Duty Free Express',
            displayBrand: 'Duty Free Express',
            brandRegion: 'Global'
        }];
        jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(of(new HttpResponse({ body: brands })));

        formData.loadFbMonoBrands(addEditForm, query);

        expect(formData.fbMonoBrands).toEqual([{
            id: 1,
            code: 'FMB1',
            description: 'Duty Free Express',
            displayBrand: 'Duty Free Express',
            brandRegion: 'Global',
            label: 'Duty Free Express - Global'
        }]);
    });

    it('should keep FB Mono brand objects without a region on their helper label', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(
            of(new HttpResponse({ body: [{ code: 'FMB1', description: 'Duty Free Express' }] as any }))
        );

        formData.loadFbMonoBrands(addEditForm, query);

        expect(formData.fbMonoBrands).toEqual([{
            code: 'FMB1',
            description: 'Duty Free Express',
            label: 'FMB1'
        }]);
    });

    it('should keep mixed legacy and configured FB Mono brands in the original order', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(of(new HttpResponse({
            body: [
                'FMB1',
                { code: 'FMB2', description: 'Boutique', displayBrand: 'Boutique', brandRegion: 'Germany' }
            ] as any
        })));

        formData.loadFbMonoBrands(addEditForm, query);

        expect(formData.fbMonoBrands).toEqual([
            'FMB1',
            {
                code: 'FMB2',
                description: 'Boutique',
                displayBrand: 'Boutique',
                brandRegion: 'Germany',
                label: 'Boutique - Germany'
            }
        ]);
    });

    it('should label an empty list when configured brands are missing', () => {
        expect((formData as any).labelConfiguredBrands()).toEqual([]);
        expect((formData as any).labelConfiguredBrands(null)).toEqual([]);
    });

    it('should treat a missing FB Mono brand response body as an empty list', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(
            of(new HttpResponse({ body: null }))
        );

        formData.loadFbMonoBrands(addEditForm, query);

        expect(formData.fbMonoBrands).toEqual([]);
    });


    it('should load Taxation Types', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse({ body: ['TaxationType1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTaxationTypes(addEditForm, query, false);

        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({ salesType: 'Value', businessType: 'Value', hybridFlag: 'Value', query });
        expect(formData.taxationTypes).toEqual(['TaxationType1']);
    });

    it('should load Taxation Types and preselect duty paid', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse({ body: ['TaxationType1', TAXATION_TYPE.DUTY_PAID] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTaxationTypes(addEditForm, query, true);

        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({ salesType: 'Value', businessType: 'Value', hybridFlag: 'Value', query });
        expect(formData.taxationTypes).toEqual([TAXATION_TYPE.DUTY_PAID, 'TaxationType1']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'taxationType', value: TAXATION_TYPE.DUTY_PAID });
    });


    it('should load Taxation Types and pass query value in dataSubject', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse({ body: ['TaxationType1'] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTaxationTypes(addEditForm, query, false);

        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({ salesType: 'Value', businessType: 'Value', hybridFlag: 'Value', query });
        expect(formData.taxationTypes).toEqual(['TaxationType1']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'taxationType', value: [] });
    });

    it(`should preselect 'Not Applicable' if salesTypeValue is 'Not Applicable'`, () => {
        const NOT_APPLICABLE_DROPDOWN_OPTION = 'Not Applicable';
        const mockResponse = { body: ['Tax Free', NOT_APPLICABLE_DROPDOWN_OPTION] };
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse(mockResponse)));
        const addEditForm = {
          get: jest.fn().mockImplementation((field: string) => {
            return { value: field === 'salesType' ? NOT_APPLICABLE_DROPDOWN_OPTION : 'Business' };
          }),
        } as any;
        const query = 'some query';
        const preselect = false;
        formData.loadTaxationTypes(addEditForm, query, preselect);
        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({
          salesType: NOT_APPLICABLE_DROPDOWN_OPTION,
          businessType: 'Business',
          hybridFlag: 'Business',
          query,
        });
        expect(formData.taxationTypes).toEqual(['Not Applicable', 'Tax Free']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({
          field: 'taxationType',
          value: NOT_APPLICABLE_DROPDOWN_OPTION,
        });
      });

    it('should load Sales Types and preselect not applicable', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSalesTypes').mockReturnValue(of(new HttpResponse({ body: ['SalesType1', NOT_APPLICABLE] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadSalesTypes(addEditForm, query, true);

        expect(fieldsOptionsService.getSalesTypes).toHaveBeenCalledWith({ locationType: 'Value', query });
        expect(formData.salesTypes).toEqual([NOT_APPLICABLE, 'SalesType1']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'salesType', value: NOT_APPLICABLE });

    });

    it('should load all brands and emit values', () => {
        jest.spyOn(locationManagementAddEditService, 'getAllBrandIds').mockReturnValue(of([1, 2, 3]));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadAllBrands();

        expect(locationManagementAddEditService.getAllBrandIds).toHaveBeenCalled();
        expect(dataSubjectNextSpy).toHaveBeenCalledTimes(2);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'multiBrand', value: [1, 2, 3] });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'totalBrands', value: 3 });
    });

    it('should load all FB brands and emit values', () => {
        jest.spyOn(fieldsOptionsService, 'getAllFbBrandIds').mockReturnValue(of([4, 5]));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadAllFbBrands();

        expect(fieldsOptionsService.getAllFbBrandIds).toHaveBeenCalled();
        expect(dataSubjectNextSpy).toHaveBeenCalledTimes(2);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'fbMultiBrand', value: [4, 5] });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'totalFbBrands', value: 2 });
    });

    it('should get external multi brands by id', () => {
        const multiBrandIds = [1, 2, 3];
        jest.spyOn(locationManagementAddEditService, 'getBrandsByIds').mockReturnValue(of(new HttpResponse({ body: { brands: [{ code: 'B1', description: 'Brand1' }, { code: 'B2', description: 'Brand2' }], totalNumberOfBrands: 2 } })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);

        formData.getExternalMultiBrandsById(multiBrandIds);

        expect(locationManagementAddEditService.getBrandsByIds).toHaveBeenCalledWith(multiBrandIds);
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'B1', description: 'Brand1' }, { code: 'B2', description: 'Brand2' }], ['code', 'description']);
        expect(formData.brands).toEqual([{ code: 'B1', description: 'Brand1' }, { code: 'B2', description: 'Brand2' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'totalBrands', value: 2 });
    });

    it('should load currencies', () => {
        jest.spyOn(locationManagementAddEditService, 'getCurrencies').mockReturnValue(of([{ code: 'USD', description: 'US Dollar' }]));

        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((elements, key) => elements);

        formData.loadCurrencies();

        expect(locationManagementAddEditService.getCurrencies).toHaveBeenCalled();
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'USD', description: 'US Dollar' }], ['code', 'description']);
        expect(helperService.createGroupsWithOptions).toHaveBeenCalledWith([{ code: 'USD', description: 'US Dollar' }], 'code');
        expect(formData.generalCurrencies).toEqual([{ code: 'USD', description: 'US Dollar' }]);
    });

    it('should load new global shop code and emit values', () => {
        const params = { companyCode: 'C1', locationType: 'LT1' } as any;
        const httpResponse: HttpResponse<IGlobalShopCode> = new HttpResponse({ body: { code: 'GSC1', misCode: 'MIS1', codeSmall: 1 } })
        jest.spyOn(locationManagementAddEditService, 'getNewGlobalShopCode').mockReturnValue(of(httpResponse));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadNewGlobalShopCode(params);

        expect(locationManagementAddEditService.getNewGlobalShopCode).toHaveBeenCalledWith(params);
        expect(dataSubjectNextSpy).toHaveBeenCalledTimes(3);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'globalCode', value: 'GSC1' });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'misCode', value: 'MIS1' });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'codeSmall', value: 1 });
    });

    it('should load operations', () => {
        const params = { countryId: 12, query: 'testQuery' };
        jest.spyOn(locationManagementAddEditService, 'getOperations').mockReturnValue(of(new HttpResponse({ body: [{ code: 'OP1', name: 'Operation1' }] })));

        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);

        formData.loadOperations(params);

        expect(locationManagementAddEditService.getOperations).toHaveBeenCalledWith(params);
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'OP1', name: 'Operation1' }], ['code', 'name']);
        expect(formData.operations).toEqual([{ code: 'OP1', name: 'Operation1' }]);
    });

    it('should load airports by country and operation', () => {
        const params = { countryId: 1, operationId: 23,  query:'' };
        jest.spyOn(locationManagementAddEditService, 'getAirports').mockReturnValue(of(new HttpResponse({ body: [{ iata: 'IATA1', name: 'Airport1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadAirportsByCountryAndOperation(params);

        expect(locationManagementAddEditService.getAirports).toHaveBeenCalledWith(params);
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ iata: 'IATA1', name: 'Airport1' }], ['iata', 'name']);
        expect(formData.airports).toEqual([{ iata: 'IATA1', name: 'Airport1' }]);
    });

    it('should load status change reasons', () => {
        const reqData = { latestLocationStatusFromHistory: { code: 'LS1' }, lastLocationStatus: { code: 'LS2' }, locationStatus: { code: 'LS3' } } as any;
        const query = 'testQuery';
        jest.spyOn(locationManagementAddEditService, 'getLocationStatusReasonByLocationStatus').mockReturnValue(of(new HttpResponse({ body: ['Reason1'] })));

        jest.spyOn(helperService, 'getCode').mockImplementation(status => status['code']);
        jest.spyOn(visibilityService, 'noTransitionPerformed').mockReturnValue(false);

        formData.loadStatusChangeReasons(reqData, query);

        expect(locationManagementAddEditService.getLocationStatusReasonByLocationStatus).toHaveBeenCalledWith({ fromStatus: 'LS2', toStatus: 'LS3', query });
        expect(formData.locationStatusReasons).toEqual(['Reason1']);
    });

    it('should load status change reasons when no transition performed', () => {
        const reqData = { latestLocationStatusFromHistory: { code: 'LS1' }, lastLocationStatus: { code: 'LS2' }, locationStatus: { code: 'LS3' } } as any;
        const query = 'testQuery';
        jest.spyOn(locationManagementAddEditService, 'getLocationStatusReasonByLocationStatus').mockReturnValue(of(new HttpResponse({ body: ['Reason1'] })));

        jest.spyOn(helperService, 'getCode').mockImplementation(status => status['code']);
        jest.spyOn(visibilityService, 'noTransitionPerformed').mockReturnValue(true);

        formData.loadStatusChangeReasons(reqData, query);

        expect(locationManagementAddEditService.getLocationStatusReasonByLocationStatus).toHaveBeenCalledWith({ fromStatus: 'LS1', toStatus: 'LS2', query });
        expect(formData.locationStatusReasons).toEqual(['Reason1']);
    });

    it('should return options from field when hasBEFiltering is true', () => {
        const field = { hasBEFiltering: true, options: 'securityZones' } as LocationAddEditFormField;
        formData.securityZones = [{ code: 'SZ1' }, { code: 'SZ2' }];

        const options = formData.getOptions(field);

        expect(options).toEqual([{ code: 'SZ1' }, { code: 'SZ2' }]);
    });

    it('should return autocompleteOptions when hasBEFiltering is false', () => {
        const field = { hasBEFiltering: false, options: 'securityZones' } as LocationAddEditFormField;
        formData.autocompleteOptions = [{ code: 'AO1' }, { code: 'AO2' }];

        const options = formData.getOptions(field);

        expect(options).toEqual([{ code: 'AO1' }, { code: 'AO2' }]);
    });

    it('should call all loaders including warehouse types when location is a warehouse', (done) => {
        const mockReqData = { locationType: 'WAREHOUSE' };
        const mockWarehouseTypes = [
            { code: 'WH1', name: 'Main Warehouse' },
            { code: 'WH2', name: 'Secondary Warehouse' }
        ];
        jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(true);
        jest.spyOn(fieldsOptionsService, 'getWarehouseTypes').mockReturnValue(of(new HttpResponse({ body: mockWarehouseTypes })));
        formData.loadFieldsByLocationType(mockReqData);
        expect(visibilityService.isWarehouseTypeVisible).toHaveBeenCalledWith(mockReqData);
        expect(fieldsOptionsService.getWarehouseTypes).toHaveBeenCalled();
        setTimeout(() => {
            expect(formData.warehouseTypes).toEqual([
                { code: 'WH1', name: 'Main Warehouse', value: 'WH1' },
                { code: 'WH2', name: 'Secondary Warehouse', value: 'WH2' }
            ]);
            done();
        }, 0);
    });

    it('should not call loadWarehouseTypes when location is not a warehouse', () => {
        const mockReqData = { locationType: 'STORE' };
        jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(false);
        const spy = jest.spyOn(formData, 'loadWarehouseTypes');
        formData.loadFieldsByLocationType(mockReqData);
        expect(visibilityService.isWarehouseTypeVisible).toHaveBeenCalledWith(mockReqData);
        expect(spy).not.toHaveBeenCalled();
    });
});

describe('Load After Save', () => {
    let formData: LocationManagementFormDataService;
    let helperService: HelperService;
    let locationManagementAddEditService: LocationManagementAddEditService;
    let fieldsOptionsService: LocationManagementFieldsOptionsService;
    let locationManagementFormService: LocationManagementFormService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                LocationManagementFormDataService,
                HelperService,
                LocationManagementAddEditService,
                LocationManagementFieldsOptionsService,
                LocationManagementVisibilityService,
                LocationManagementFormService
            ],
            
        });
        formData = TestBed.inject(LocationManagementFormDataService);
        helperService = TestBed.inject(HelperService);
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
        fieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
        locationManagementFormService = TestBed.inject(LocationManagementFormService);
    });

    it('should call loadShopGrades in loadFieldsBySalesType', () => {
        const spy = jest.spyOn(formData, 'loadShopGrades').mockImplementation();
        const reqData = {} as any;
        formData.loadFieldsBySalesType(reqData);
        expect(spy).toHaveBeenCalledWith(reqData, '');
    });

    it('should return early in loadFieldsByBranch if company or branch is missing', () => {
        const spy = jest.spyOn(formData as any, 'loadBackOfficeByBranch');
        formData.loadFieldsByBranch({ company: {}, branch: {} } as any);
        expect(spy).not.toHaveBeenCalled();
    });

    it('should return early in loadAfterSave if company code is missing', () => {
        const spy1 = jest.spyOn(formData as any, 'loadLocalShopCodeByCompany');
        const spy2 = jest.spyOn(formData as any, 'loadCitiesByCountry');
        formData.loadAfterSave({ company: {} } as any);
        expect(spy1).not.toHaveBeenCalled();
        expect(spy2).not.toHaveBeenCalled();
    });

    it('should return early in loadAfterSave if country is missing', () => {
        const spy1 = jest.spyOn(formData as any, 'loadLocalShopCodeByCompany');
        const spy2 = jest.spyOn(formData as any, 'loadCitiesByCountry');
        formData.loadAfterSave({ company: { code: 'C1' } } as any);
        expect(spy1).not.toHaveBeenCalled();
        expect(spy2).not.toHaveBeenCalled();
    });

    it('should call loadLocalShopCodeByCompany and loadCitiesByCountry in loadAfterSave', () => {
        const spy1 = jest.spyOn(formData as any, 'loadLocalShopCodeByCompany').mockImplementation();
        const spy2 = jest.spyOn(formData as any, 'loadCitiesByCountry').mockImplementation();
        formData.loadAfterSave({ company: { code: 'C1' }, country: { id: 1 }, id: 2 } as any);
        expect(spy1).toHaveBeenCalledWith({ companyCode: 'C1' });
        expect(spy2).toHaveBeenCalledWith({ countryId: 1, locationId: 2 });
    });

    it('should process companies in loadCompanies', () => {
        jest.spyOn(locationManagementAddEditService, 'getCompanies').mockReturnValue(of([{ code: 'C1', name: 'Company1' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((arr, key) => arr);
        const dataSubjectSpy = jest.spyOn(formData.dataSubject$, 'next');
        formData.loadCompanies();
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalled();
        expect(helperService.createGroupsWithOptions).toHaveBeenCalled();
        expect(dataSubjectSpy).toHaveBeenCalledWith({ field: 'company' });
    });

    it('should set isLoadingCompanies to true when loadCompanies starts', () => {
        jest.spyOn(locationManagementAddEditService, 'getCompanies').mockReturnValue(
            timer(100).pipe(map(() => [{ code: 'C1', name: 'Company1' }]))
        );
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((arr, key) => arr);
        
        formData.loadCompanies();
        
        expect(formData.isLoadingCompanies).toBe(true);
    });

    it('should set isLoadingCompanies to false when loadCompanies completes successfully', () => {
        jest.spyOn(locationManagementAddEditService, 'getCompanies').mockReturnValue(of([{ code: 'C1', name: 'Company1' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((arr, key) => arr);
        
        formData.loadCompanies();
        
        expect(formData.isLoadingCompanies).toBe(false);
    });

    it('should set isLoadingCompanies to false when loadCompanies fails', () => {
        jest.spyOn(locationManagementAddEditService, 'getCompanies').mockReturnValue(throwError(() => new Error('API Error')));
        
        formData.loadCompanies();
        
        expect(formData.isLoadingCompanies).toBe(false);
    });

    it('should return false for isLoadingCompanies initially', () => {
        expect(formData.isLoadingCompanies).toBe(false);
    });

    it('should process brands in loadBrands', () => {
        jest.spyOn(locationManagementAddEditService, 'getBrands').mockReturnValue(of({ content: [{ code: 'B1', description: 'Brand1' }] } as any));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        formData.loadBrands('query');
        expect(formData.brands).toEqual([{ code: 'B1', description: 'Brand1' }]);
    });

    it('should process fbMultiBrands in loadFbMultiBrands', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand&1' }) } as any;
        jest.spyOn(fieldsOptionsService, 'getFbBrands').mockReturnValue(of({ content: [{ code: 'FB1', description: 'FB Brand1' }] } as any));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        formData.loadFbMultiBrands(addEditForm, 'query');
        expect(formData.fbMultiBrands).toEqual([{ code: 'FB1', description: 'FB Brand1' }]);
    });

    it('should display FB Multibrands as Code - Brand Region when region is present', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'External F&B Multibrand' }) } as any;
        jest.spyOn(fieldsOptionsService, 'getFbBrands').mockReturnValue(of({
            content: [
                { id: 1, code: 'Acafe', brandRegion: 'Global' },
                { id: 4, code: 'Aperol', brandRegion: 'Global' },
            ],
        } as any));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation(elements =>
            elements.map(element => ({
                ...element,
                label: [element.code, element.description].filter(Boolean).join(' - '),
            }))
        );

        formData.loadFbMultiBrands(addEditForm, 'query');

        expect(formData.fbMultiBrands).toEqual([
            { id: 1, code: 'Acafe', brandRegion: 'Global', label: 'Acafe - Global' },
            { id: 4, code: 'Aperol', brandRegion: 'Global', label: 'Aperol - Global' },
        ]);
    });

    it('should process categories in loadCategories', () => {
        jest.spyOn(locationManagementAddEditService, 'getCategories').mockReturnValue(of([{ code: 'CAT1', description: 'Category1' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        formData.loadCategories();
        expect(formData.categories).toEqual([{ code: 'CAT1', description: 'Category1' }]);
    });

    it('should process currencies in loadCurrencies', () => {
        jest.spyOn(locationManagementAddEditService, 'getCurrencies').mockReturnValue(of([{ code: 'CUR1', description: 'Currency1' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((arr, key) => arr);
        formData.loadCurrencies();
        expect(formData.generalCurrencies).toEqual([{ code: 'CUR1', description: 'Currency1' }]);
    });

    it('should process region and subregion in loadFieldsByCompany', () => {
        const company = {
            code: 'C1',
            id: 1,
            regionId: 1,
            subregionId: 1,
            businessUnitId: 1
        } as ICompanyForLocation;
        jest.spyOn(helperService, 'setLabelOnEntity').mockImplementation((entity, keys, shortName?) => 'label');
        const region: IRegion = {
            code: "RE1",
            id: 1,
            name: "Europe, Middle East & Africa"
        };
        const subregion: IRegion = {
            code: "BU01",
            id: 1,
            name: "UK & Ireland"
        };
        const businessUnit: ILookup = {
            code: "BU31",
            id: 6,
            name: "United Kingdom"
        };
        jest.spyOn(locationManagementFormService, 'getRegionById').mockReturnValue(of(region));
        jest.spyOn(locationManagementFormService, 'getSubRegionById').mockReturnValue(of(subregion));
        jest.spyOn(locationManagementFormService, 'getBusinessUnitById').mockReturnValue(of(businessUnit));
        const dataSubjectSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadFieldsByCompany(company);

        expect(dataSubjectSpy).toHaveBeenCalledWith({ field: 'region-company', value: region });
        expect(dataSubjectSpy).toHaveBeenCalledWith({ field: 'subregion-company', value: subregion });
        expect(dataSubjectSpy).toHaveBeenCalledWith({ field: 'businessUnit-company', value: businessUnit });
    });

    it('should process cluster, division, country, and local shop code in loadFieldsByCompany', () => {
        const company = { code: 'C1', id: 1 } as any;
        jest.spyOn(formData as any, 'loadRegionByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadBusinessUnitByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadClusterByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadDivisionByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadCountryByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadLocalShopCodeByCompany').mockImplementation();
        formData.loadFieldsByCompany(company);
        expect((formData as any).loadRegionByCompany).toHaveBeenCalledWith(company);
        expect((formData as any).loadBusinessUnitByCompany).toHaveBeenCalledWith(company);
        expect((formData as any).loadClusterByCompany).toHaveBeenCalledWith({ companyId: company.id });
        expect((formData as any).loadDivisionByCompany).toHaveBeenCalledWith({ companyCode: company.code });
        expect((formData as any).loadCountryByCompany).toHaveBeenCalledWith({ companyCode: company.code });
        expect((formData as any).loadLocalShopCodeByCompany).toHaveBeenCalledWith({ companyCode: company.code });
    });

    it('should call loadTerminalsByAirport in loadFieldsByAirport', () => {
        const spy = jest.spyOn(formData, 'loadTerminalsByAirport').mockImplementation();
        const reqData = {} as any;
        formData.loadFieldsByAirport(reqData);
        expect(spy).toHaveBeenCalledWith(reqData);
    });

    it('should call loadCitiesByCountry and loadBranchesByCountry in loadFieldsByCountry', () => {
        const spy1 = jest.spyOn(formData as any, 'loadCitiesByCountry').mockImplementation();
        const spy2 = jest.spyOn(formData as any, 'loadBranchesByCountry').mockImplementation();
        formData.loadFieldsByCountry({ company: { code: 'C1' }, country: { id: 1 }, id: 2 } as any);
        expect(spy1).toHaveBeenCalledWith({ countryId: 1, locationId: 2 });
        expect(spy2).toHaveBeenCalledWith({ companyCode: 'C1', countryId: 1, locationId: 2 });
    });

    it('should load business types level 2', () => {
        const query = 'testQuery';
        const mockResponse = [{ code: 'BTL2-1' }];
        jest.spyOn(fieldsOptionsService, 'getBusinessTypesLevel2').mockReturnValue(of(new HttpResponse({ body: mockResponse })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        const dataSubjectNextSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadBusinessTypesLevel2('BT1', query);

        expect(fieldsOptionsService.getBusinessTypesLevel2).toHaveBeenCalledWith({ businessType: 'BT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(formData.businessTypesLevel2).toEqual(mockResponse);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'businessTypeLvl2', value: query });
    });

    it('should load business types level 2 and preselect when preselectValue is provided and found', () => {
        const query = 'testQuery';
        const preselectValue = 'F&B';
        const mockResponse = [{ code: 'F&B', label: 'F&B' }, { code: 'BTL2-1', label: 'Other' }];
        jest.spyOn(fieldsOptionsService, 'getBusinessTypesLevel2').mockReturnValue(of(new HttpResponse({ body: mockResponse })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        const dataSubjectNextSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadBusinessTypesLevel2('BT1', query, preselectValue);

        expect(fieldsOptionsService.getBusinessTypesLevel2).toHaveBeenCalledWith({ businessType: 'BT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(formData.businessTypesLevel2).toEqual(mockResponse);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'businessTypeLvl2', value: { code: 'F&B', label: 'F&B' } });
    });

    it('should load business types level 2 and not preselect when preselectValue is provided but not found', () => {
        const query = 'testQuery';
        const preselectValue = 'NonExistent';
        const mockResponse = [{ code: 'BTL2-1', label: 'Other' }];
        jest.spyOn(fieldsOptionsService, 'getBusinessTypesLevel2').mockReturnValue(of(new HttpResponse({ body: mockResponse })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        const dataSubjectNextSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadBusinessTypesLevel2('BT1', query, preselectValue);

        expect(fieldsOptionsService.getBusinessTypesLevel2).toHaveBeenCalledWith({ businessType: 'BT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(formData.businessTypesLevel2).toEqual(mockResponse);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'businessTypeLvl2', value: query });
    });

    it('should load business types level 2 and preselect by label when code does not match', () => {
        const query = 'testQuery';
        const preselectValue = 'Convenience';
        const mockResponse = [{ code: 'CONV', label: 'Convenience' }, { code: 'BTL2-1', label: 'Other' }];
        jest.spyOn(fieldsOptionsService, 'getBusinessTypesLevel2').mockReturnValue(of(new HttpResponse({ body: mockResponse })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        const dataSubjectNextSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadBusinessTypesLevel2('BT1', query, preselectValue);

        expect(fieldsOptionsService.getBusinessTypesLevel2).toHaveBeenCalledWith({ businessType: 'BT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(formData.businessTypesLevel2).toEqual(mockResponse);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'businessTypeLvl2', value: { code: 'CONV', label: 'Convenience' } });
    });
});