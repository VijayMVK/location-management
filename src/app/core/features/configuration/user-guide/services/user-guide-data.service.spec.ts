import { TestBed } from '@angular/core/testing';
import { UserGuideDataService } from './user-guide-data.service';

describe('UserGuideDataService', () => {
    let service: UserGuideDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [UserGuideDataService]
        });
        service = TestBed.inject(UserGuideDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should have an initial tableRefreshSignal value of 0', () => {
        expect(service.tableRefreshSignal()).toBe(0);
    });

    it('should increment tableRefreshSignal when refreshTable is called', () => {
        const initialValue = service.tableRefreshSignal();

        service.refreshTable();

        expect(service.tableRefreshSignal()).toBe(initialValue + 1);
    });

    it('should increment tableRefreshSignal multiple times when refreshTable is called multiple times', () => {
        const initialValue = service.tableRefreshSignal();

        service.refreshTable();
        service.refreshTable();
        service.refreshTable();

        expect(service.tableRefreshSignal()).toBe(initialValue + 3);
    });

    it('should return a readonly signal', () => {
        const signal = service.tableRefreshSignal();

        expect(typeof service.tableRefreshSignal).toBe('function');
        expect(typeof signal).toBe('number');
    });

    it('should maintain signal state across multiple service instances within the same injector', () => {
        const service1 = TestBed.inject(UserGuideDataService);
        const service2 = TestBed.inject(UserGuideDataService);

        expect(service1).toBe(service2); // Should be the same instance
        expect(service1.tableRefreshSignal()).toBe(service2.tableRefreshSignal());

        service1.refreshTable();

        expect(service1.tableRefreshSignal()).toBe(service2.tableRefreshSignal());
    });
});
