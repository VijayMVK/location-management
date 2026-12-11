import { TestBed } from '@angular/core/testing';

import { LocationManagementAddEditStoreService } from 'app/core/features/location-management/components/location-management-add-edit/location-management-add-edit.store.service';
import { CommonValidatorsService } from 'app/shared/services/common-validators.service';

describe('CommonValidatorsService', () => {
  let service: CommonValidatorsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: LocationManagementAddEditStoreService,
          useValue: {
            requestData: jest.fn().mockReturnValue({}),
          },
        },
      ],
    });
    service = TestBed.inject(CommonValidatorsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
