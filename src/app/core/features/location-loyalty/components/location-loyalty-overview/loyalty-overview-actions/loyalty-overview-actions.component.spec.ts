import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoyaltyOverviewActionsComponent } from './loyalty-overview-actions.component';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faFileExcel } from '@fortawesome/free-solid-svg-icons';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { LocationLoyaltyDataService } from 'app/core/features/location-loyalty/services/location-loyalty-data.service';
import { LoyaltyOverviewService } from 'app/core/features/location-loyalty/services/loyalty-overview.service';
import { of, throwError } from 'rxjs';
import * as fileSaver from 'file-saver';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';

describe('LoyaltyOverviewActionsComponent', () => {
  let component: LoyaltyOverviewActionsComponent;
  let fixture: ComponentFixture<LoyaltyOverviewActionsComponent>;
  let locationLoyaltyDataService: LocationLoyaltyDataService;
  let loyaltyOverviewService: LoyaltyOverviewService;
  let parsingInProgressService: ParsingInProgressService;

  const BLOB = new Blob(['abc'], {
    type: 'application/json'
  });
  const RESPONSE = new HttpResponse({ body: BLOB });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoyaltyOverviewActionsComponent,
        MatMenuModule,
        MatTooltipModule,
        MatButtonModule,
        FontAwesomeModule],
      providers: [
        LocationLoyaltyDataService,
        LoyaltyOverviewService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    })
      .compileComponents();

    const iconLibrary = TestBed.inject(FaIconLibrary);
    iconLibrary.addIcons(faDownload, faFileExcel);

    fixture = TestBed.createComponent(LoyaltyOverviewActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService);
    loyaltyOverviewService = TestBed.inject(LoyaltyOverviewService);
    parsingInProgressService = TestBed.inject(ParsingInProgressService);

    jest.spyOn(fileSaver, 'saveAs').mockImplementation(jest.fn());
    locationLoyaltyDataService.setExportParams({
      gridHasRows: true,
      exportParams: { sort: ['lastModifiedDate,desc'] }
    });
  });


  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should close dialog when standard export is successful', () => {
    const parsingInProgressCloseSpy: jest.SpyInstance = jest.spyOn(parsingInProgressService, 'closeParsingInProgressDialog');
    jest.spyOn(loyaltyOverviewService, 'exportStandardExcel').mockReturnValueOnce(of(RESPONSE));

    fixture.detectChanges();
    component.exportStandardExcel();

    expect(parsingInProgressCloseSpy).toHaveBeenCalled();
  });

  it('should close dialog when standard export fails', () => {
    const parsingInProgressCloseSpy: jest.SpyInstance = jest.spyOn(parsingInProgressService, 'closeParsingInProgressDialog');
    jest.spyOn(loyaltyOverviewService, 'exportStandardExcel').mockReturnValue(throwError(() => new Error('Error')));

    fixture.detectChanges();

    component.exportStandardExcel();

    expect(parsingInProgressCloseSpy).toHaveBeenCalled();
  });

  it('should close dialog when detailed export is successful', () => {
    const parsingInProgressCloseSpy: jest.SpyInstance = jest.spyOn(parsingInProgressService, 'closeParsingInProgressDialog');
    jest.spyOn(loyaltyOverviewService, 'exportDetailedExcel').mockReturnValueOnce(of(RESPONSE));

    fixture.detectChanges();
    component.exportDetailedExcel();

    expect(parsingInProgressCloseSpy).toHaveBeenCalled();
  });

  it('should close dialog when detailed export fails', () => {
    const parsingInProgressCloseSpy: jest.SpyInstance = jest.spyOn(parsingInProgressService, 'closeParsingInProgressDialog');
    jest.spyOn(loyaltyOverviewService, 'exportDetailedExcel').mockReturnValue(throwError(() => new Error('Error')));

    fixture.detectChanges();

    component.exportDetailedExcel();

    expect(parsingInProgressCloseSpy).toHaveBeenCalled();
  });
});
