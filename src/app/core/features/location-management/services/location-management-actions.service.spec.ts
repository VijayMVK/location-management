import { TestBed } from '@angular/core/testing';
import { LocationManagementActionsService } from './location-management-actions.service';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ILocationDetails } from 'app/shared/models/location-details.model';

describe('LocationManagementActionsService', () => {
    let service: LocationManagementActionsService;
    let permissionsServiceMock: jest.Mocked<Pick<LocationManagementPermissionsService, 'getMostPermissiveRoleAvailable' | 'isContributorOnNewPendingApproval'>>;

    const buildRequestData = (requestStatus?: string): ILocationDetails =>
        ({ requestStatus } as ILocationDetails);

    beforeEach(() => {
        permissionsServiceMock = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue(undefined),
            isContributorOnNewPendingApproval: jest.fn().mockReturnValue(false),
        };

        TestBed.configureTestingModule({
            providers: [
                LocationManagementActionsService,
                { provide: LocationManagementPermissionsService, useValue: permissionsServiceMock },
            ],
        });

        service = TestBed.inject(LocationManagementActionsService);
    });

    describe('isRequestStatusEmpty', () => {
        it('returns true when request status is missing', () => {
            expect(service.isRequestStatusEmpty(buildRequestData())).toBe(true);
        });

        it('returns false when request status is set', () => {
            expect(service.isRequestStatusEmpty(buildRequestData(REQUEST_STATUS.DRAFT))).toBe(false);
        });
    });

    describe('isSaveVisible', () => {
        it('returns true when request status is empty', () => {
            expect(service.isSaveVisible(buildRequestData())).toBe(true);
        });

        it('returns true for save-visible statuses', () => {
            expect(service.isSaveVisible(buildRequestData(REQUEST_STATUS.DRAFT))).toBe(true);
        });

        it('returns false for non-save-visible statuses', () => {
            expect(service.isSaveVisible(buildRequestData(REQUEST_STATUS.REJECTED))).toBe(false);
        });
    });

    describe('isSubmitForApprovalVisible', () => {
        it('returns true for contributor when status is draft', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_CONTRIBUTOR });

            expect(service.isSubmitForApprovalVisible(buildRequestData(REQUEST_STATUS.DRAFT))).toBe(true);
        });

        it('returns false when user is not contributor', () => {
            expect(service.isSubmitForApprovalVisible(buildRequestData(REQUEST_STATUS.DRAFT))).toBe(false);
        });
    });

    describe('isApproveVisible', () => {
        it('returns true for manager with approve-visible status', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MANAGER });

            expect(service.isApproveVisible(buildRequestData(REQUEST_STATUS.NEW_PENDING_APPROVAL))).toBe(true);
        });

        it('returns true for supervisor with approve-visible status', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR });

            expect(service.isApproveVisible(buildRequestData(REQUEST_STATUS.CHANGE_PENDING_APPROVAL))).toBe(true);
        });

        it('returns false when user has no approval role', () => {
            expect(service.isApproveVisible(buildRequestData(REQUEST_STATUS.NEW_PENDING_APPROVAL))).toBe(false);
        });
    });

    describe('isOtherActionsVisible', () => {
        it('returns true for submitted status', () => {
            expect(service.isOtherActionsVisible(buildRequestData(REQUEST_STATUS.SUBMITTED))).toBe(true);
        });

        it('returns false for other statuses', () => {
            expect(service.isOtherActionsVisible(buildRequestData(REQUEST_STATUS.DRAFT))).toBe(false);
        });
    });

    describe('shouldLeavePageAfterSave', () => {
        it('returns true when status is submitted', () => {
            expect(service.shouldLeavePageAfterSave(buildRequestData(REQUEST_STATUS.SUBMITTED))).toBe(true);
        });

        it('returns true when contributor is on new pending approval', () => {
            permissionsServiceMock.isContributorOnNewPendingApproval.mockReturnValue(true);

            expect(service.shouldLeavePageAfterSave(buildRequestData(REQUEST_STATUS.NEW_PENDING_APPROVAL))).toBe(true);
        });

        it('returns false otherwise', () => {
            expect(service.shouldLeavePageAfterSave(buildRequestData(REQUEST_STATUS.DRAFT))).toBe(false);
        });
    });
});
