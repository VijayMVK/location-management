import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { LocationLayoutOverviewComponent } from './location-layout-overview.component';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DatePipe } from '@angular/common';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faEdit, faEye, faFilter, faSave, faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationLayoutOverviewDataService } from './location-layout-overview-data.service';
import { LocationLayoutOverviewService } from './location-layout-overview.service';
import { LocationLayoutSpecificFiltersService } from './location-layout-specific-filters.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view/location-layout-edit-view-data.service';
import { LocationLayoutUtilsService } from '../../services/location-layout-utils.service';

describe('LocationLayoutOverviewComponent', () => {
  let component: LocationLayoutOverviewComponent;
  let fixture: ComponentFixture<LocationLayoutOverviewComponent>;
  let broadcastMock: { onUnitOfMeasureChanged: jest.Mock };
  let serviceMock: { getUnitOfMeasure: jest.Mock };

  beforeEach(async () => {
    broadcastMock = {
      onUnitOfMeasureChanged: jest.fn(),
    };

    serviceMock = {
      getUnitOfMeasure: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LocationLayoutOverviewComponent, FontAwesomeModule],
      providers: [
        {
          provide: UnitsOfMeasureBroadcastService,
          useValue: broadcastMock,
        },
        {
          provide: UnitsOfMeasureService,
          useValue: serviceMock,
        },
        DatePipe,
        SelectionService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LocationLayoutPermissionsService,
          useValue: {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER })
          }
        },
        ...LAYOUT_PIPES_TEST_PROVIDERS,
        LocationLayoutOverviewDataService,
        LocationLayoutOverviewService,
        LocationLayoutSpecificFiltersService,
        LocationLayoutEditViewDataService,
        LocationLayoutUtilsService
      ],
    }).compileComponents();
    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faSearch, faTrashAlt, faFilter, faEdit, faEye, faDownload, faSave);

    fixture = TestBed.createComponent(LocationLayoutOverviewComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeDefined();
  });

  it('should fetch unit of measure on init and on broadcast', () => {
    const change$ = new Subject<void>();
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(change$.asObservable());
    serviceMock.getUnitOfMeasure.mockReturnValue(of({ body: 'sqm' } as any));

    fixture.detectChanges();
    expect(serviceMock.getUnitOfMeasure).toHaveBeenCalledTimes(1);
    expect(component.unitOfMeasure).toBe('sqm');

    change$.next();
    expect(serviceMock.getUnitOfMeasure).toHaveBeenCalledTimes(2);
  });

  it('should call getUnitOfMeasure and listenToUnitOfMeasureChanges in ngOnInit just once', () => {
    const getSpy = jest.spyOn(component, 'getUnitOfMeasure');
    const listenSpy = jest.spyOn(component, 'listenToUnitOfMeasureChanges');
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(new Subject());
    serviceMock.getUnitOfMeasure.mockReturnValue(of({ body: 'sqft' }));

    component.ngOnInit();

    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(listenSpy).toHaveBeenCalledTimes(1);
  });

  it('should handle error from getUnitOfMeasure', () => {
    serviceMock.getUnitOfMeasure.mockReturnValue(throwError(() => new Error('Failed')));
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(new Subject<void>().asObservable());

    fixture.detectChanges();

    expect(component.unitOfMeasure).toBeUndefined();
  });

  it('should update unitOfMeasure on subsequent broadcasts', () => {
    const change$ = new Subject<void>();
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(change$.asObservable());
    serviceMock.getUnitOfMeasure
      .mockReturnValueOnce(of({ body: 'sqm' } as any))
      .mockReturnValueOnce(of({ body: 'sqft' } as any));

    fixture.detectChanges();
    expect(component.unitOfMeasure).toBe('sqm');

    change$.next();
    expect(component.unitOfMeasure).toBe('sqft');
    expect(serviceMock.getUnitOfMeasure).toHaveBeenCalledTimes(2);
  });

  it('should set unitOfMeasure to expected string', () => {
    serviceMock.getUnitOfMeasure.mockReturnValue(of({ body: 'sqm' }));
    component.getUnitOfMeasure();
    expect(component.unitOfMeasure).toBe('sqm');
  });
});
