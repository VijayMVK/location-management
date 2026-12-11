import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationLoyaltyOverviewComponent } from './location-loyalty-overview.component';
import { LocationLoyaltyDataService } from '../../services/location-loyalty-data.service';
import { of } from 'rxjs';
import { SelectionService } from 'app/shared/services/selection.service';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { LocationLoyaltyLockService } from '../../services/location-loyalty-lock.service';
import { LoyaltyOverviewService } from '../../services/loyalty-overview.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { faBan, faDownload, faEdit, faEye, faFileExcel, faFilter, faSave, faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';

describe('LocationLoyaltyOverviewComponent', () => {
  let component: LocationLoyaltyOverviewComponent;
  let fixture: ComponentFixture<LocationLoyaltyOverviewComponent>;
  let locationLoyaltyDataService: LocationLoyaltyDataService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationLoyaltyOverviewComponent, FontAwesomeModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        SelectionService,
        LocationLoyaltyDataService,
        LoyaltyOverviewService,
        {
          provide: LocationLoyaltyLockService,
          useValue: {
            checkLock: jest.fn(),
            releaseLock: jest.fn(),
            lockRightPanel: jest.fn(),
            unlockRightPanel: jest.fn()
          }
        }
      ]
    })
      .compileComponents();
    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faFilter, faEdit, faEye, faSave, faBan, faSearch, faTrashAlt, faDownload, faFileExcel);
    fixture = TestBed.createComponent(LocationLoyaltyOverviewComponent);
    component = fixture.componentInstance;
    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update right panel selection when receiving a selection', () => {
    const select: ILoyaltyRightPanelSelection = {
      id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };
    const getRightPanelSelectionSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'getRightPanelSelection').mockReturnValue(of(select));

    component.ngOnInit();

    expect(getRightPanelSelectionSpy).toHaveBeenCalledTimes(1);
    expect(component.rightPanelSelection).toStrictEqual(select);
  });
});
