import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActionVisibilityPipe } from './organic-growth-visibility.pipe';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { OrganicGrowthUtilsService } from 'app/core/features/organic-growth/services/organic-growth-utils.service';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { IOrganicGrowthPeriod } from 'app/core/features/organic-growth/models/organic-growth.model';
import { CLOSE_ACTION, REOPEN_ACTION } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';


describe('ActionVisibilityPipe', () => {

  let organicGrowthPermissionsService: OrganicGrowthPermissionsService;
  let pipe: ActionVisibilityPipe;
  const period: IOrganicGrowthPeriod = {
    id: 1,
    period: 202410,
    cutOffDate: '2024-11-15'
  };


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ActionVisibilityPipe, OrganicGrowthPermissionsService,
        OrganicGrowthUtilsService,
        provideHttpClient(),
        provideHttpClientTesting()
      ],
    });
    organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
    pipe = TestBed.inject(ActionVisibilityPipe);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return false on guest role', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST
    } as any);

    const actionsVisibleAsGuest = pipe.transform(CLOSE_ACTION, period);

    expect(actionsVisibleAsGuest).toBe(false);
  });

  it('should return true on close action when before cutOffDate', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);

    const periodCutOffDateFuture: IOrganicGrowthPeriod = {
      id:2,
      period: 209912,
      cutOffDate: '2099-12-31'
    };
    const closedWithOpenStatus = pipe.transform(CLOSE_ACTION, periodCutOffDateFuture);

    expect(closedWithOpenStatus).toBe(true);
  });

  it('should return true on close action when og supervisor and after cutOffDate', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR
    } as any);

    const closedWithReopenStatus = pipe.transform(CLOSE_ACTION, period);

    expect(closedWithReopenStatus).toBe(true);
  });

  it('should return false on close action when contributor and after cutOffDate', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);

    const closedWithReopenStatus = pipe.transform(CLOSE_ACTION, period);

    expect(closedWithReopenStatus).toBe(false);
  });

  it('should return true on reopen action when og supervisor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR
    } as any);

    const reopenWithClosedStatus = pipe.transform(REOPEN_ACTION, period);

    expect(reopenWithClosedStatus).toBe(true);
  });

  it('should return false on reopen action when contributor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);

    const reopenNonSupervisor = pipe.transform(REOPEN_ACTION, period);

    expect(reopenNonSupervisor).toBe(false);
  });

  it('should return false on dummy action', () => {
    jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
      value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
    } as any);

    const dummyAction = pipe.transform({ action: 'dummy', status: 'dummy' }, period);

    expect(dummyAction).toBe(false);
  });
});
