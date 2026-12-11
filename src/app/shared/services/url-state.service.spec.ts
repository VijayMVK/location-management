import { TestBed } from '@angular/core/testing';

import { UrlStateService } from './url-state.service';
import { Location } from '@angular/common';

describe('UrlStateService', () => {
  let service: UrlStateService;
  const mockLocation = {
  path: jest.fn(),
  replaceState: jest.fn()
};

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{provide: Location, useValue: mockLocation}]
    });
    service = TestBed.inject(UrlStateService);
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should replace /new with /edit/{id} and call replaceState', () => {
    mockLocation.path.mockReturnValue('/locations/new');
    service.updateNewToEditUrl(42);
    expect(mockLocation.replaceState).toHaveBeenCalledWith('/locations/edit/42');
  });
});
