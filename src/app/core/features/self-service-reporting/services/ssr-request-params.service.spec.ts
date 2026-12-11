import { SsrRequestParamsService } from './ssr-request-params.service';
import { TestBed } from '@angular/core/testing';
import { HelperService } from 'app/core/services/helper.service';

describe('SsrRequestParamsService', () => {
    let service: SsrRequestParamsService;
    let helperMock: { sort: jest.Mock };

    beforeEach(() => {
        helperMock = {
            sort: jest.fn().mockReturnValue(['id,desc'])
        };

        TestBed.configureTestingModule({
            providers: [SsrRequestParamsService, {provide: HelperService, useValue: helperMock}]
        }).compileComponents();

        service = TestBed.inject(SsrRequestParamsService);
    });

    it('builds params with event, includes page/size/query and uses helper sort', () => {
        const event = { first: 10, rows: 5, sortField: 'name', sortOrder: 1 };
        const lazyLoadEvent = { rows: 20, sortField: null, sortOrder: null };

        const params = service.buildRequestParams({
            event,
            lazyLoadEvent,
            currentSearch: 'q',
            isSearchFilter: false,
            defaultSortField: 'id',
            defaultEventSortOrder: 1,
            defaultLazySortOrder: -1
        });

        expect(params.size).toBe(5);
        expect(params.page).toBe(2); // 10 / 5
        expect(params.query).toBe('q');
        expect(params.sort).toEqual(['id,desc']);
        expect(helperMock.sort).toHaveBeenCalledWith('name', 1, 'id');
    });

    it('sets default sort order when event.sortField is missing', () => {
        const event = { first: 0, rows: 10, sortField: undefined, sortOrder: undefined };
        const lazyLoadEvent = { rows: 10, sortField: null, sortOrder: null };

        service.buildRequestParams({
            event,
            lazyLoadEvent,
            isSearchFilter: false,
            defaultSortField: 'id',
            defaultEventSortOrder: 1,
            defaultLazySortOrder: -1
        });

        expect(event.sortOrder).toBe(1);
        expect(helperMock.sort).toHaveBeenCalledWith(undefined, 1, 'id');
    });

    it('builds params without event and applies default lazy sort order', () => {
        const lazyLoadEvent = { rows: 25, sortField: undefined, sortOrder: undefined };

        const params = service.buildRequestParams({
            lazyLoadEvent,
            isSearchFilter: false,
            defaultSortField: 'processedAt',
            defaultEventSortOrder: -1,
            defaultLazySortOrder: -1
        });

        expect(params.size).toBe(25);
        expect(params.page).toBeUndefined();
        expect(lazyLoadEvent.sortOrder).toBe(-1);
        expect(helperMock.sort).toHaveBeenCalledWith(undefined, -1, 'processedAt');
        expect(params.sort).toEqual(['id,desc']);
    });

    it('uses noEventSortOrderOverride when provided (without event)', () => {
        const lazyLoadEvent = { rows: 15, sortField: 'processedAt', sortOrder: -1 };

        service.buildRequestParams({
            lazyLoadEvent,
            isSearchFilter: false,
            defaultSortField: 'processedAt',
            defaultEventSortOrder: -1,
            defaultLazySortOrder: -1,
            noEventSortOrderOverride: 0
        });

        expect(helperMock.sort).toHaveBeenCalledWith('processedAt', 0, 'processedAt');
    });
});