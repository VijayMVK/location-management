import {TestBed} from '@angular/core/testing';
import {StateStorageService} from './state-storage.service';
import {SessionStorageService} from 'ngx-webstorage';

describe('StateStorageService (Jest)', () => {
    let service: StateStorageService;
    let mockSessionStorage: jest.Mocked<SessionStorageService>;

    beforeEach(() => {
        mockSessionStorage = {
            retrieve: jest.fn(),
            store: jest.fn(),
            clear: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                StateStorageService,
                { provide: SessionStorageService, useValue: mockSessionStorage }
            ]
        });

        service = TestBed.inject(StateStorageService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should get previous state', () => {
        mockSessionStorage.retrieve.mockReturnValue({ name: 'home' });
        const result = service.getPreviousState();
        expect(result).toEqual({ name: 'home' });
        expect(mockSessionStorage.retrieve).toHaveBeenCalledWith('previousState');
    });

    it('should reset previous state', () => {
        service.resetPreviousState();
        expect(mockSessionStorage.clear).toHaveBeenCalledWith('previousState');
    });

    it('should store previous state', () => {
        service.storePreviousState('home', { id: 123 });
        expect(mockSessionStorage.store).toHaveBeenCalledWith('previousState', {
            name: 'home',
            params: { id: 123 }
        });
    });

    it('should get destination state', () => {
        service.getDestinationState();
        expect(mockSessionStorage.retrieve).toHaveBeenCalledWith('destinationState');
    });

    it('should store url', () => {
        service.storeUrl('/dashboard');
        expect(mockSessionStorage.store).toHaveBeenCalledWith('previousUrl', '/dashboard');
    });

    it('should get url', () => {
        service.getUrl();
        expect(mockSessionStorage.retrieve).toHaveBeenCalledWith('previousUrl');
    });

    it('should store app mode', () => {
        service.storeAppMode('admin');
        expect(mockSessionStorage.store).toHaveBeenCalledWith('appMode', 'admin');
    });

    it('should store destination state', () => {
        const destination = { name: 'page1', data: { role: 'user' } };
        const params = { page: 2 };
        const from = { name: 'login' };

        service.storeDestinationState(destination, params, from);

        expect(mockSessionStorage.store).toHaveBeenCalledWith('destinationState', {
            destination: {
                name: 'page1',
                data: { role: 'user' }
            },
            params: { page: 2 },
            from: { name: 'login' }
        });
    });

    it('should store layout state', () => {
        service.storeLayoutState('/layout-url', { layout: 'grid' });
        expect(mockSessionStorage.store).toHaveBeenCalledWith('layoutState', {
            url: '/layout-url',
            state: { layout: 'grid' }
        });
    });

    it('should get layout state', () => {
        service.getLayoutState();
        expect(mockSessionStorage.retrieve).toHaveBeenCalledWith('layoutState');
    });

    it('should reset layout state', () => {
        service.resetLayoutState();
        expect(mockSessionStorage.clear).toHaveBeenCalledWith('layoutState');
    });
});
