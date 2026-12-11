import { Subject, of, throwError } from 'rxjs';
import { COMPANY_TYPES } from 'app/shared/constants/company-management-form.constants';
import { BINARY_OPTIONS } from 'app/shared/constants/binary-options.constants';
import { CompanyManagementFormData } from './company-management-add-edit.data';

describe('CompanyManagementFormData', () => {
    let serviceMock: any;
    let helperServiceMock: any;
    let dataSubject$: Subject<any>;
    let formData: CompanyManagementFormData;

    beforeEach(() => {
        serviceMock = {
            getRegions: jest.fn(),
            getSubregions: jest.fn(),
            getGroups: jest.fn(),
            getCountries: jest.fn().mockReturnValue(of([])),
            getDivisions: jest.fn().mockReturnValue(of([])),
            getClusters: jest.fn().mockReturnValue(of([])),
            getCurrencies: jest.fn().mockReturnValue(of([])),
            getBusinessUnits: jest.fn().mockReturnValue(of([])),
            getCompanyStatuses: jest.fn(),
            getReportingActiveStatuses: jest.fn()
        };
        helperServiceMock = {
            addLabelToElements: jest.fn((arr) => arr.map(e => ({ ...e, shortName: e.code + '-' + e.name }))),
            addLabelAndSortByCode: jest.fn((arr) => arr),
            createGroupsWithOptions: jest.fn((arr) => [{ group: 'A', options: arr }]),
            triggerSnackBar: jest.fn()
        };
        dataSubject$ = new Subject();
        formData = new CompanyManagementFormData(serviceMock, helperServiceMock, dataSubject$);
    });

    it('should initialize default values in constructor', () => {
        expect(formData.companyTypes).toEqual(expect.arrayContaining(Object.values(COMPANY_TYPES)));
        expect(formData.groups).toEqual([]);
        expect(formData.countries).toEqual([]);
        expect(formData.yesNoRadioOptions).toStrictEqual(BINARY_OPTIONS);
    });

    it('getDropdownValuesFromConstant should return sorted array', () => {
        const result = (formData as any).getDropdownValuesFromConstant({ A: 'Beta', B: 'Alpha' });
        expect(result).toEqual(['Alpha', 'Beta']);
    });

    it('should load initial data and call loadRegions/loadSubregions as expected', () => {
        const spyRegions = jest.spyOn(formData, 'loadRegions');
        const spySubregions = jest.spyOn(formData, 'loadSubregions');
        const spyBusinessUnits = jest.spyOn(formData, 'loadBusinessUnits');
        serviceMock.getGroups.mockReturnValue(of({ body: [] }));
        serviceMock.getRegions.mockReturnValue(of({ body: { regions: [] } }));
        serviceMock.getSubregions.mockReturnValue(of({ body: { subregions: [] } }));
        const requestData = {
            country: { id: 1 },
            region: { id: 2 },
            subregion: { id: 3, code: 'SA' },
            businessUnit: { id: 4 }
        } as any;
        formData.loadInitialData(requestData);
        expect(spyRegions).toHaveBeenCalledWith(1, true);
        expect(spySubregions).toHaveBeenCalledWith(1, 2, { id: 3, code: 'SA' }, true);
        expect(spyBusinessUnits).toHaveBeenCalledWith('SA', { id: 4 });
    });

    it('should handle regions API success and emit when 1 region exists', (done) => {
        serviceMock.getRegions.mockReturnValue(of({ body: { regions: [{ id: 1, code: 'R1', name: 'Region1' }] } }));
        const spy = jest.spyOn(dataSubject$, 'next');
        formData.loadRegions(1, false);
        setTimeout(() => {
            expect(formData.regions.length).toBe(1);
            expect(spy).toHaveBeenCalledWith({ field: 'region', value: formData.regions[0], ignoreReset: false });
            done();
        });
    });

    it('should handle regions API error and reset list', (done) => {
        serviceMock.getRegions.mockReturnValue(throwError(() => ({ error: { message: 'Error' } })));
        formData.loadRegions(1, false);
        setTimeout(() => {
            expect(helperServiceMock.triggerSnackBar).toHaveBeenCalledWith('Error', 5, 'dismissable');
            expect(formData.regions).toEqual([]);
            done();
        });
    });

    it('should handle subregions API success and emit based on subregion presence', (done) => {
        const spy = jest.spyOn(dataSubject$, 'next');
        serviceMock.getSubregions.mockReturnValue(of({ body: { subregions: [{ id: 1, code: 'S1', name: 'Sub1' }] } }));
        formData.loadSubregions(1, 2, { id: 5 } as any, false);
        setTimeout(() => {
            expect(formData.subregions.length).toBe(1);
            expect(spy).toHaveBeenCalledWith({ field: 'subregion', value: formData.subregions[0], initial: true, ignoreReset: false});
            expect(spy).toHaveBeenCalledWith({ field: 'subregion', value: { id: 5 }, initial: false, ignoreReset: false });
            done();
        });
    });

    it('should handle subregions API error and reset list', (done) => {
        serviceMock.getSubregions.mockReturnValue(throwError(() => ({ error: { message: 'SubError' } })));
        formData.loadSubregions(1, 2, null, false);
        setTimeout(() => {
            expect(helperServiceMock.triggerSnackBar).toHaveBeenCalledWith('SubError', 5, 'dismissable');
            expect(formData.subregions).toEqual([]);
            done();
        });
    });

    it('should load and sort groups', () => {
        serviceMock.getGroups.mockReturnValue(of({ body: ['Zebra', 'Apple', 'Banana'] }));
        formData.loadGroups();
        expect(formData.groups).toEqual(['Apple', 'Banana', 'Zebra']);
    });

    it('should load countries and apply helper methods correctly', () => {
        const countriesMock = [{ code: 'US', name: 'United States' }, { code: 'DE', name: 'Germany' }];
        const labeled = countriesMock.map(c => ({ ...c, label: `${c.code} - ${c.name}` }));
        serviceMock.getCountries.mockReturnValue(of(countriesMock));
        helperServiceMock.addLabelAndSortByCode.mockReturnValue(labeled);
        helperServiceMock.createGroupsWithOptions.mockReturnValue([{ group: 'A', options: labeled }]);
        formData.loadCountries();
        expect(helperServiceMock.addLabelAndSortByCode).toHaveBeenCalledWith(countriesMock, ['code', 'name']);
        expect(helperServiceMock.createGroupsWithOptions).toHaveBeenCalledWith(labeled, 'code');
        expect(formData.countries).toEqual([{ group: 'A', options: labeled }]);
    });

    it('should handle empty groups response gracefully', () => {
        serviceMock.getGroups.mockReturnValue(of({ body: [] }));
        formData.loadGroups();
        expect(formData.groups).toEqual([]);
    });

    it('should handle businessUnits API success and emit when 1 business unit exists', (done) => {
        serviceMock.getBusinessUnits.mockReturnValue(of([{ id: 1, code: 'BU1', name: 'Business Unit 1' }]));
        const spy = jest.spyOn(dataSubject$, 'next');
        formData.loadBusinessUnits('SUB123');
        setTimeout(() => {
            expect(formData.businessUnits.length).toBe(1);
            expect(spy).toHaveBeenCalledWith({ field: 'businessUnit', value: formData.businessUnits[0], initial: true });
            done();
        });
    });

    it('should handle businessUnits API success and emit based on provided businessUnit', (done) => {
        const spy = jest.spyOn(dataSubject$, 'next');
        serviceMock.getBusinessUnits.mockReturnValue(of([{ id: 2, code: 'BU2', name: 'Business Unit 2' }]));
        const providedBU = { id: 99, code: 'BU99', name: 'Provided BU' } as any;
        formData.loadBusinessUnits('SUB456', providedBU);
        setTimeout(() => {
            expect(formData.businessUnits.length).toBe(1);
            expect(spy).toHaveBeenCalledWith({ field: 'businessUnit', value: providedBU, initial: false });
            done();
        });
    });

    it('should handle businessUnits API error and reset list', (done) => {
        serviceMock.getBusinessUnits.mockReturnValue(throwError(() => ({ error: { message: 'BU Error' } })));
        formData.loadBusinessUnits('SUB789');
        setTimeout(() => {
            expect(helperServiceMock.triggerSnackBar).toHaveBeenCalledWith('BU Error', 5, 'dismissable');
            expect(formData.businessUnits).toEqual([]);
            done();
        });
    });

    it('should load company statuses', () => {
        serviceMock.getCompanyStatuses.mockReturnValue(of([{ code: 'Open' }, { code: 'Close' }]));
        formData.loadCompanyStatuses();
        expect(formData.companyStatuses.length).toEqual(2);
    });

    it('should load and filter company statuses', () => {
        serviceMock.getCompanyStatuses.mockReturnValue(of([{ code: 'Open' }, { code: 'Close' }]));
        formData.loadCompanyStatuses('Open');
        expect(formData.companyStatuses?.length).toEqual(2);
        expect(formData.autocompleteOptions?.length).toEqual(0);
    });

    it('should load company reporting active status', () => {
        serviceMock.getReportingActiveStatuses.mockReturnValue(of( [{code:'Open'}, {code: 'Close'}] ));
        formData.loadReportingActiveStatuses();
        expect(formData.reportingActiveStatuses.length).toEqual(2);
    });

    it('should load  and filter company reporting active statuses', () => {
        serviceMock.getReportingActiveStatuses.mockReturnValue(of( [{code:'Open'}, {code: 'Close'}] ));
        formData.loadReportingActiveStatuses('Open');
        expect(formData.reportingActiveStatuses?.length).toEqual(2);
        expect(formData.autocompleteOptions?.length).toEqual(0);
    });
});
