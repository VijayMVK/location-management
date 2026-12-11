import { AccountService } from 'app/core/services/account.service';
import { OGEditablePipe } from './organic-growth-edit-accessibility.pipe';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { OrganicGrowthUtilsService } from 'app/core/features/organic-growth/services/organic-growth-utils.service';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { ORGANIC_GROWTH_PERIOD_STATUS, ORGANIC_GROWTH_STATUSES } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('OrganicGrowthTooltipPipe', () => {
    let organicGrowthPermissionsService: OrganicGrowthPermissionsService;
    let organicGrowthUtilsService: OrganicGrowthUtilsService;
    let pipe: OGEditablePipe;
    const AccountServiceMock = {
        identity: jest.fn().mockImplementation(() => Promise.resolve()),
        getAuthenticationState: jest.fn().mockImplementation(() => of())
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                OGEditablePipe,
                OrganicGrowthUtilsService,
                OrganicGrowthPermissionsService,
                { provide: AccountService, useValue: AccountServiceMock },
                provideHttpClient(), provideHttpClientTesting()
            ]
        });
        organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
        organicGrowthUtilsService = TestBed.inject(OrganicGrowthUtilsService);
        pipe = TestBed.inject(OGEditablePipe);
    });

    it('create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it('should get editable false for organic growth included no', () => {
        jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
        } as any);
        const organicGrowth: IOrganicGrowthGeneralInfo = {
            ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
            isIncluded: false
        };
        const result: boolean = pipe.transform(organicGrowth);

        expect(result).toBe(false);
    });

    it('should get editable false for ogStatus closed', () => {
        jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
        } as any);

        const organicGrowth: IOrganicGrowthGeneralInfo = { ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE };
        const result: boolean = pipe.transform(organicGrowth);

        expect(result).toBe(false);
    });

    it('should get editable false when no period provided', () => {
        jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
        } as any);

        const organicGrowth: IOrganicGrowthGeneralInfo = {
            ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
            period: null
        };
        const result: boolean = pipe.transform(organicGrowth);
        expect(result).toBe(false);
    });

    it('should get editable true when user is og supervisor', () => {
        jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR
        } as any);

        const organicGrowth: IOrganicGrowthGeneralInfo = {
            ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
            period: {
                id: 1,
                period: 202401,
                startDate: '2024-01-15',
                cutOffDate: '2024-02-15',
                hardCutOffDate: '2024-04-15',
                status: ORGANIC_GROWTH_PERIOD_STATUS.REOPENED
            },
            isIncluded: true
        };

        const result: boolean = pipe.transform(organicGrowth);
        expect(organicGrowthPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
        expect(result).toBe(true);
    });

    it('should get editable false when afterCutOffDate and user not og supervisor', () => {
        jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
        } as any);
        jest.spyOn(organicGrowthUtilsService, 'isAfterCutOffDate').mockReturnValue(true);

        const organicGrowth: IOrganicGrowthGeneralInfo = {
            ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
            period: {
                id: 1,
                period: 202401,
                startDate: '2024-01-15',
                cutOffDate: '2024-02-15',
                hardCutOffDate: '2024-04-15',
                status: ORGANIC_GROWTH_PERIOD_STATUS.REOPENED
            },
            isIncluded: true
        };

        const result: boolean = pipe.transform(organicGrowth);
        expect(organicGrowthPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
        expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
        expect(result).toBe(false);
    });

    it('should get editable true when before cutOff date', () => {
        jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
        } as any);
        jest.spyOn(organicGrowthUtilsService, 'isAfterCutOffDate').mockReturnValue(false);

        const organicGrowth: IOrganicGrowthGeneralInfo = {
            ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
            period: {
                id: 1,
                period: 202401,
                startDate: '2024-01-15',
                cutOffDate: '2024-02-15',
                hardCutOffDate: '2024-04-15',
                status: ORGANIC_GROWTH_PERIOD_STATUS.CLOSED
            },
            isIncluded: true
        };

        const result: boolean = pipe.transform(organicGrowth);
        expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
        expect(result).toBe(true);
    });
});
