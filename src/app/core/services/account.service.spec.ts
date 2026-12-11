import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { AccountService } from './account.service';
import { SessionStorageService } from 'ngx-webstorage';
import { Account } from 'app/shared/models/account.model';
import { provideHttpClient } from '@angular/common/http';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('AccountService', () => {
    let service: AccountService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                SessionStorageService
            ]
        });

        service = TestBed.inject(AccountService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('fetch', () => {
        it('should make HTTP GET request to account endpoint', () => {
            service.fetch().subscribe();

            const req = httpMock.expectOne({ method: 'GET' });
            const resourceUrl = environment.serverApiUrl + 'api/sm/account';

            expect(req.request.url).toEqual(resourceUrl);
            req.flush({});
        });
    });

    describe('hasAuthority', () => {
        it('should return true when has the authority', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR] };

            const result = service.hasAuthority(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR);

            expect(result).toBe(true);
        });

        it('should return false when does not have the authority', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR] };

            const result = service.hasAuthority(USER_ROLE_TYPES.LOCATION_MANAGER);

            expect(result).toBe(false);
        });
        it('should return false when not authenticated', () => {
            service['authenticated'] = false;
            service['userIdentity'] = { authorities: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR] };

            const result = service.hasAuthority(USER_ROLE_TYPES.LOCATION_MANAGER);

            expect(result).toBe(false);
        });
        it('should return false when no authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: [] };

            const result = service.hasAuthority(USER_ROLE_TYPES.LOCATION_MANAGER);

            expect(result).toBe(false);
        });
    });

    describe('hasRole', () => {
        it('should delegate to hasAuthority and return true when role exists', () => {
            jest.spyOn(service, 'hasAuthority').mockReturnValue(true);

            const result = service.hasRole(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR);

            expect(service.hasAuthority).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR);
            expect(result).toBe(true);
        });

        it('should delegate to hasAuthority and return false when role does not exist', () => {
            jest.spyOn(service, 'hasAuthority').mockReturnValue(false);

            const result = service.hasRole(USER_ROLE_TYPES.LOCATION_MANAGER);

            expect(service.hasAuthority).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_MANAGER);
            expect(result).toBe(false);
        });
    });

    describe('hasAnyAuthority', () => {
        it('should return false when user is not authenticated', () => {
            service['authenticated'] = false;

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity is null', () => {
            service['authenticated'] = true;
            service['userIdentity'] = null;

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity has no authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: [] };

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity authorities is undefined', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: undefined };

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return true when user has any of the required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER', 'ROLE_ADMIN'] };

            const result = service.hasAnyAuthority(['ROLE_ADMIN', 'ROLE_MANAGER']);

            expect(result).toBe(true);
        });

        it('should return false when user has none of the required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER'] };

            const result = service.hasAnyAuthority(['ROLE_ADMIN', 'ROLE_MANAGER']);

            expect(result).toBe(false);
        });
    });

    describe('hasEveryAuthority', () => {
        it('should return false when user is not authenticated', () => {
            service['authenticated'] = false;

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity is null', () => {
            service['authenticated'] = true;
            service['userIdentity'] = null;

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity has no authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: [] };

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity authorities is undefined', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: undefined };

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return true when user has all required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER', 'ROLE_ADMIN'] };

            const result = service.hasEveryAuthority(['ROLE_USER', 'ROLE_ADMIN']);

            expect(result).toBe(true);
        });

        it('should return false when user has some but not all required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER'] };

            const result = service.hasEveryAuthority(['ROLE_USER', 'ROLE_ADMIN']);

            expect(result).toBe(false);
        });
    });

    describe('identity', () => {
        it('should return cached user identity when available and force is false', async () => {
            const mockAccount = new Account();
            mockAccount.login = 'testuser';
            service['userIdentity'] = mockAccount;
            service['authenticated'] = true;

            const result = await service.identity();

            expect(result).toEqual(mockAccount);
        });

        it('should fetch user identity from server when not cached', async () => {
            const mockAccount = new Account();
            mockAccount.login = 'testuser';
            mockAccount.authorities = ['ROLE_USER'];

            jest.spyOn(service['authenticationState'], 'next');

            const identityPromise = service.identity();

            const req = httpMock.expectOne({ method: 'GET' });
            req.flush(mockAccount);

            const result = await identityPromise;

            expect(result).toEqual(mockAccount);
            expect(service['authenticated']).toBe(true);
            expect(service['authenticationState'].next).toHaveBeenCalledWith(mockAccount);
        });

        it('should handle null response from server', async () => {
            jest.spyOn(service['authenticationState'], 'next');

            const identityPromise = service.identity();

            const req = httpMock.expectOne({ method: 'GET' });
            req.flush(null);

            const result = await identityPromise;

            expect(result).toBeNull();
            expect(service['authenticated']).toBe(false);
            expect(service['authenticationState'].next).toHaveBeenCalledWith(null);
        });

        it('should handle error response from server', async () => {
            jest.spyOn(service['authenticationState'], 'next');

            const identityPromise = service.identity();

            const req = httpMock.expectOne({ method: 'GET' });
            req.error(new ProgressEvent('Network error'), { status: 500, statusText: 'Internal Server Error' });

            const result = await identityPromise;

            expect(result).toBeNull();
            expect(service['authenticated']).toBe(false);
            expect(service['authenticationState'].next).toHaveBeenCalledWith(null);
        });
    });
});
