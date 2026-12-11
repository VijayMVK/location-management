import {LocationManagementOptionsEditabilityService} from './location-management-options-editability.service';
import {HelperService} from 'app/core/services/helper.service';
import {LocationManagementPermissionsService} from 'app/core/features/location-management/services/location-management-permissions.service';
import {LOCATION_STATUS} from 'app/shared/constants/location-management-form.constants';
import {TestBed} from '@angular/core/testing';
import { LOCATION_STATUS_FIELD } from '../costants/location-management-form-sections/location-schedule-section';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('LocationManagementOptionsEditabilityService (Jest)', () => {
    let service: LocationManagementOptionsEditabilityService;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockPermissionsService: jest.Mocked<LocationManagementPermissionsService>;

    beforeEach(() => {
        mockHelperService = {
            getCode: jest.fn()
        } as any;

        mockPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [LocationManagementOptionsEditabilityService, {provide: HelperService, useValue: mockHelperService}, {provide: LocationManagementPermissionsService, useValue: mockPermissionsService}]
        }).compileComponents();

        service = TestBed.inject(LocationManagementOptionsEditabilityService);
    });

    describe('isLocationStatusOptionDisabled', () => {
        it('should return false if lastLocationStatus is missing', () => {
            const result = service.isLocationStatusOptionDisabled({ alreadyInSubmitStatus: true } as any, 'OPEN');
            expect(result).toBe(false);
        });

        it('should return false if alreadyInSubmitStatus is false', () => {
            const result = service.isLocationStatusOptionDisabled({ lastLocationStatus: LOCATION_STATUS.OPEN, alreadyInSubmitStatus: false } as any, 'OPEN');
            expect(result).toBe(false);
        });

        it('should return false if most permissive role is LOCATION_SUPERVISOR', () => {
            mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);
            const result = service.isLocationStatusOptionDisabled({ lastLocationStatus: LOCATION_STATUS.OPEN, alreadyInSubmitStatus: true } as any, 'OPEN');
            expect(result).toBe(false);
        });
    });

    describe('isOptionAvailable', () => {
        it('should return true if option is in constant list', () => {
            const result = (service as any).isOptionAvailable(['OPEN', 'CLOSED'], 'OPEN');
            expect(result).toBe(true);
        });

        it('should return false if option is not in constant list', () => {
            const result = (service as any).isOptionAvailable(['OPEN', 'CLOSED'], 'TEMP');
            expect(result).toBe(false);
        });
    });
});
