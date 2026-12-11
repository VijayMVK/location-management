import { TestBed } from '@angular/core/testing';
import { OrganicGrowthTooltipPipe } from './organic-growth-tooltip.pipe';
import { AccountService } from 'app/core/services/account.service';
import { of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { OrganicGrowthUtilsService } from 'app/core/features/organic-growth/services/organic-growth-utils.service';
import {
  CURRENT_MONTH_CLOSED_TOOLTIP,
  EDIT_DISABLED_GENERAL_TOOLTIP,
  EDIT_TOOLTIP,
  OG_EXCLUDED
} from 'app/shared/constants/organic-growth-messages.constants';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { ORGANIC_GROWTH_PERIOD_STATUS, ORGANIC_GROWTH_STATUSES } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';

describe('OrganicGrowthTooltipPipe', () => {
  let organicGrowthPermissionsService: OrganicGrowthPermissionsService;
  let organicGrowthUtilsService: OrganicGrowthUtilsService;
  let pipe: OrganicGrowthTooltipPipe;
  const AccountServiceMock = {
    identity: jest.fn().mockImplementation(() => Promise.resolve()),
    getAuthenticationState: jest.fn().mockImplementation(() => of())
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OrganicGrowthTooltipPipe,
        OrganicGrowthUtilsService,
        OrganicGrowthPermissionsService,
        { provide: AccountService, useValue: AccountServiceMock },
        provideHttpClient(), provideHttpClientTesting()
      ]
    });
    organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
    organicGrowthUtilsService = TestBed.inject(OrganicGrowthUtilsService);
    pipe = TestBed.inject(OrganicGrowthTooltipPipe);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should get excluded tooltip for organic growth not included', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);
    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
      isIncluded: false
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(OG_EXCLUDED);
  });

  it('should get editable disabled tooltip for organic growth guest', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST
    } as any);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
      isIncluded: true
    };
    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(EDIT_DISABLED_GENERAL_TOOLTIP);
  });

  it('should get current month closed tooltip for ogStatus closed', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
      isIncluded: true
    };
    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(CURRENT_MONTH_CLOSED_TOOLTIP);
  });

  it('should get edit disabled general tooltip when no period provided', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: null,
      isIncluded: true
    };
    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(EDIT_DISABLED_GENERAL_TOOLTIP);
  });

  it('should get edit tooltip when user is og supervisor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR
    } as any);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: {
        id: 1,
        period: 202401,
        startDate: "2024-01-15",
        cutOffDate: "2024-02-15",
        hardCutOffDate: "2024-04-15",
        status: ORGANIC_GROWTH_PERIOD_STATUS.REOPENED
      },
      isIncluded: true
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(organicGrowthPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    expect(tooltip).toBe(EDIT_TOOLTIP);
  });


  it('should get edit disabled tooltip when afterCutOffDate and user not og supervisor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);
    jest.spyOn(organicGrowthUtilsService, 'isAfterCutOffDate').mockReturnValue(true);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: {
        id: 1,
        period: 202401,
        startDate: "2024-01-15",
        cutOffDate: "2024-02-15",
        hardCutOffDate: "2024-04-15",
        status: ORGANIC_GROWTH_PERIOD_STATUS.REOPENED
      },
      isIncluded: true
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(organicGrowthPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
    expect(tooltip).toBe(EDIT_DISABLED_GENERAL_TOOLTIP);
  });

  it('should get edit tooltip when before cutOff date', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);
    jest.spyOn(organicGrowthUtilsService, 'isAfterCutOffDate').mockReturnValue(false);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: {
        id: 1,
        period: 202401,
        startDate: "2024-01-15",
        cutOffDate: "2024-02-15",
        hardCutOffDate: "2024-04-15",
        status: ORGANIC_GROWTH_PERIOD_STATUS.CLOSED
      },
      isIncluded: true
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
    expect(tooltip).toBe(EDIT_TOOLTIP);
  });

});
