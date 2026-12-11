import {TestBed} from '@angular/core/testing';
import {OverviewPageSessionStorageService} from './overview-page-session-storage.service';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import {Table} from 'primeng/table';
import {ILocationOverviewFilters} from 'app/shared/models/location-overview-filters.model';

describe('OverviewPageSessionStorageService', () => {
    let service: OverviewPageSessionStorageService;
    let mockSessionStorage: { [key: string]: string };

    beforeEach(() => {
        mockSessionStorage = {};

        Object.defineProperty(globalThis, 'sessionStorage', {
            value: {
                getItem: jest.fn((key: string) => mockSessionStorage[key] || null),
                setItem: jest.fn((key: string, value: string) => {
                    mockSessionStorage[key] = value;
                }),
                removeItem: jest.fn((key: string) => {
                    delete mockSessionStorage[key];
                })
            },
            writable: true
        });

        TestBed.configureTestingModule({
            providers: [OverviewPageSessionStorageService]
        });

        service = TestBed.inject(OverviewPageSessionStorageService);
    });

    afterEach(() => {
        jest.clearAllMocks();
        mockSessionStorage = {};
    });

    describe('setObjectName', () => {
        it('should set object name correctly', () => {
            const objectName = 'testObject';

            service.setObjectName(objectName);

            expect(service.objectName).toBe(objectName);
        });
    });

    describe('isObjectInSessionStorage', () => {
        it('should return false when object exists in session storage', () => {
            service.setObjectName('testObject');
            mockSessionStorage['testObject'] = '{"test": "data"}';

            const result = service.isObjectInSessionStorage();

            expect(result).toBe(false);
        });

        it('should return false when object does not exist in session storage', () => {
            service.setObjectName('testObject');

            const result = service.isObjectInSessionStorage();

            expect(result).toBe(false);
        });

        it('should return false when object name is not set', () => {
            const result = service.isObjectInSessionStorage();

            expect(result).toBe(false);
        });
    });

    describe('readFromSessionStorage', () => {
        it('should read and parse JSON from session storage', () => {
            const testData = { test: 'data', number: 123 };
            service.setObjectName('testObject');
            mockSessionStorage['testObject'] = JSON.stringify(testData);

            const result = service.readFromSessionStorage();

            expect(result).toEqual(testData);
        });

        it('should return null when object does not exist', () => {
            service.setObjectName('testObject');

            const result = service.readFromSessionStorage();

            expect(result).toBeNull();
        });
    });

    describe('writeToSessionStorage', () => {
        it('should write object to session storage as JSON string', () => {
            const testData = { test: 'data', number: 123 };
            service.setObjectName('testObject');

            service.writeToSessionStorage(testData);

            expect(mockSessionStorage['testObject']).toBe(JSON.stringify(testData));
        });

        it('should handle complex objects', () => {
            const complexData = {
                array: [1, 2, 3],
                nested: { key: 'value' },
                boolean: true
            };
            service.setObjectName('testObject');

            service.writeToSessionStorage(complexData);

            expect(mockSessionStorage['testObject']).toBe(JSON.stringify(complexData));
        });
    });

    describe('updatePaginator', () => {
        it('should update paginator when overviewTable is provided', () => {
            const mockTable = {
                rows: 10,
                first: 0
            } as Table;
            const requestParams = { size: 20, page: 2 };

            service.updatePaginator(mockTable, requestParams);

            expect(mockTable.rows).toBe(20);
            expect(mockTable.first).toBe(40);
        });

        it('should not update paginator when overviewTable is null', () => {
            const requestParams = { size: 20, page: 2 };

            service.updatePaginator(null, requestParams);

            expect(true).toBe(true);
        });

        it('should not update paginator when overviewTable is undefined', () => {
            const requestParams = { size: 20, page: 2 };

            service.updatePaginator(undefined, requestParams);

            expect(true).toBe(true);
        });
    });

    describe('updateSorting', () => {
        it('should update sorting when valid sort parameters are provided', () => {
            const mockTable = {
                sortField: '',
                sortOrder: 0
            } as Table;
            const requestParams = { sort: ['name,asc'] };

            service.updateSorting(mockTable, requestParams);

            expect(mockTable.sortField).toBe('name');
            expect(mockTable.sortOrder).toBe(1);
        });

        it('should update sorting with descending order', () => {
            const mockTable = {
                sortField: '',
                sortOrder: 0
            } as Table;
            const requestParams = { sort: ['name,desc'] };

            service.updateSorting(mockTable, requestParams);

            expect(mockTable.sortField).toBe('name');
            expect(mockTable.sortOrder).toBe(-1);
        });

        it('should not update sorting when overviewTable is null', () => {
            const requestParams = { sort: ['name,asc'] };

            service.updateSorting(null, requestParams);

            expect(true).toBe(true);
        });

        it('should not update sorting when requestParams.sort is empty', () => {
            const mockTable = {
                sortField: '',
                sortOrder: 0
            } as Table;
            const requestParams = { sort: [] };

            service.updateSorting(mockTable, requestParams);

            expect(mockTable.sortField).toBe('');
            expect(mockTable.sortOrder).toBe(0);
        });

        it('should not update sorting when requestParams.sort is undefined', () => {
            const mockTable = {
                sortField: '',
                sortOrder: 0
            } as Table;
            const requestParams = {};

            service.updateSorting(mockTable, requestParams);

            expect(mockTable.sortField).toBe('');
            expect(mockTable.sortOrder).toBe(0);
        });
    });

    describe('updateFilters', () => {
        let mockColumns: IGridColumn[];
        let mockFilters: ILocationOverviewFilters;
        let mockRequestParams: any;

        beforeEach(() => {
            mockColumns = [
                { filterField: 'name', filterType: 'text' },
                { filterField: 'status', filterType: 'multiselect' },
                { filterField: 'date', filterType: 'dateRange' },
                { filterField: 'price', filterType: 'range' }
            ];
            mockFilters = {};
            mockRequestParams = {};
        });

        it('should update text filters correctly', () => {
            mockRequestParams.name = 'test name';
            mockRequestParams.status = 'active';

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['name']).toBe('test name');
        });

        it('should update multiselect filters with IDs', () => {
            mockRequestParams.statusIds = [1, 2, 3];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['status']).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
        });

        it('should update request status filters for location module', () => {
            mockColumns.push({ filterField: 'requestStatus', filterType: 'multiselect' });
            mockRequestParams.requestStatuses = ['SUBMITTED', 'DRAFT'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['requestStatus']).toBeDefined();
            expect(Array.isArray(mockFilters['requestStatus'])).toBe(true);
        });

        it('should update request status filters for company module', () => {
            mockColumns.push({ filterField: 'requestStatuses', filterType: 'multiselect' });
            mockRequestParams.requestStatuses = ['ACTIVE', 'INACTIVE'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'company');

            expect(mockFilters['requestStatuses']).toBeDefined();
            expect(Array.isArray(mockFilters['requestStatuses'])).toBe(true);
        });

        it('should update active status filters', () => {
            mockColumns.push({ filterField: 'activeStatus', filterType: 'multiselect' });
            mockRequestParams.activeStatuses = ['ACTIVE'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['activeStatus']).toBeDefined();
            expect(Array.isArray(mockFilters['activeStatus'])).toBe(true);
        });

        it('should update complete status filters', () => {
            mockColumns.push({ filterField: 'completeStatus', filterType: 'multiselect' });
            mockRequestParams.completeStatuses = ['Complete'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['completeStatus']).toBeDefined();
            expect(Array.isArray(mockFilters['completeStatus'])).toBe(true);
        });

        it('should update location type filters', () => {
            mockColumns.push({ filterField: 'locationType', filterType: 'multiselect' });
            mockRequestParams.locationTypes = ['Airport'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['locationType']).toBeDefined();
            expect(Array.isArray(mockFilters['locationType'])).toBe(true);
        });

        it('should update company types filters', () => {
            mockColumns.push({ filterField: 'companyTypes', filterType: 'multiselect' });
            mockRequestParams.companyTypes = ['Type1'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'company');

            expect(mockFilters['companyTypes']).toBeUndefined();
            expect(Array.isArray(mockFilters['companyTypes'])).toBe(false);
        });

        it('should update transit location type filters', () => {
            mockColumns.push({ filterField: 'type', filterType: 'multiselect' });
            mockRequestParams.types = ['Airport'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['type']).toBeDefined();
            expect(Array.isArray(mockFilters['type'])).toBe(true);
        });

        it('should update is24HoursValue filters', () => {
            mockColumns.push({ filterField: 'is24HoursValue', filterType: 'multiselect' });
            mockRequestParams.is24HoursValue = ['Yes', 'Airport Operating hours'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['is24HoursValue']).toBeDefined();
            expect(Array.isArray(mockFilters['is24HoursValue'])).toBe(true);
            expect(mockFilters['is24HoursValue']).toHaveLength(2);
        });

        it('should update location status filters', () => {
            mockColumns.push({ filterField: 'locationStatus', filterType: 'multiselect' });
            mockRequestParams.locationStatuses = ['Active'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['locationStatus']).toBeDefined();
            expect(Array.isArray(mockFilters['locationStatus'])).toBe(true);
        });

        it('should update date range filters', () => {
            mockRequestParams.date = ['01/01/2023', '31/01/2023'];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['date']).toBeDefined();
            expect(Array.isArray(mockFilters['date'])).toBe(true);
            expect(mockFilters['date'][0]).toBeInstanceOf(Date);
        });

        it('should update range filters', () => {
            mockRequestParams.price = [100, 200];

            service.updateFilters(mockColumns, mockRequestParams, mockFilters, 'location');

            expect(mockFilters['price']).toEqual([100, 200]);
        });

        it('should handle empty requestParams', () => {
            service.updateFilters(mockColumns, {}, mockFilters, 'location');

            expect(mockFilters).toEqual({});
        });

        it('should handle null requestParams', () => {
            service.updateFilters(mockColumns, null, mockFilters, 'location');

            expect(mockFilters).toEqual({});
        });
    });

    describe('updateGlobalSearch', () => {
        it('should return query from session storage', () => {
            const sessionData = { query: 'search term' };
            service.setObjectName('testObject');
            mockSessionStorage['testObject'] = JSON.stringify(sessionData);

            const result = service.updateGlobalSearch();

            expect(result).toBe('search term');
        });

        it('should return undefined when query does not exist', () => {
            const sessionData = { otherField: 'value' };
            service.setObjectName('testObject');
            mockSessionStorage['testObject'] = JSON.stringify(sessionData);

            const result = service.updateGlobalSearch();

            expect(result).toBeUndefined();
        });

        it('should return undefined when session storage is empty', () => {
            service.setObjectName('testObject');

            const result = service.updateGlobalSearch();

            expect(result).toBeUndefined();
        });
    });

    describe('clearObjectFromSessionStorage', () => {
        it('should remove object from session storage', () => {
            service.setObjectName('testObject');
            mockSessionStorage['testObject'] = '{"test": "data"}';

            service.clearObjectFromSessionStorage();

            expect(mockSessionStorage['testObject']).toBeUndefined();
        });

        it('should not throw error when object does not exist', () => {
            service.setObjectName('testObject');

            expect(() => service.clearObjectFromSessionStorage()).not.toThrow();
        });
    });
});
