import {LocationManagementTrackByService} from './location-management-track-by.service';
import { TestBed } from '@angular/core/testing';

describe('LocationManagementTrackByService (Jest)', () => {
    let service: LocationManagementTrackByService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationManagementTrackByService]
        }).compileComponents();

        service = TestBed.inject(LocationManagementTrackByService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('trackById', () => {
        it('should return item.id', () => {
            const item = { id: 123 };
            expect(service.trackById(0, item)).toBe(123);
        });
    });

    describe('trackByName', () => {
        it('should return item.name', () => {
            const item = { name: 'Test Name' };
            expect(service.trackByName(1, item)).toBe('Test Name');
        });
    });

    describe('trackByGroupLetter', () => {
        it('should return item.groupLetter', () => {
            const item = { groupLetter: 'A' };
            expect(service.trackByGroupLetter(2, item)).toBe('A');
        });
    });

    describe('trackByField', () => {
        it('should return item.field', () => {
            const item = { field: 'email' };
            expect(service.trackByField(3, item)).toBe('email');
        });
    });

    describe('trackByLocationSqmCategory', () => {
        it('should return category code when present', () => {
            const category = { category: { code: '10', label: 'Tobacco' } };
            expect(service.trackByLocationSqmCategory(0, category)).toBe('10');
        });

        it('should fall back to label then index', () => {
            expect(service.trackByLocationSqmCategory(1, { category: { label: 'Walkway' } })).toBe('Walkway');
            expect(service.trackByLocationSqmCategory(2, { category: {} })).toBe(2);
        });
    });

    describe('trackByVariousProperties', () => {
        it('should return item.id if present', () => {
            const item = { id: 1, name: 'Name' };
            expect(service.trackByVariousProperties(4, item)).toBe(1);
        });

        it('should return item.name if id is missing', () => {
            const item = { name: 'Fallback Name' };
            expect(service.trackByVariousProperties(5, item)).toBe('Fallback Name');
        });

        it('should return item itself if id and name are missing', () => {
            const item = { value: 42 };
            expect(service.trackByVariousProperties(6, item)).toEqual(item);
        });

        it('should return undefined if item is undefined', () => {
            expect(service.trackByVariousProperties(7, undefined)).toBeUndefined();
        });
    });
});
