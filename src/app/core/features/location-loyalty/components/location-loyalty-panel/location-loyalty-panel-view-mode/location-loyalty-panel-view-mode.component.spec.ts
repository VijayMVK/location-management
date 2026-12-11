import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLoyaltyPanelViewModeComponent } from './location-loyalty-panel-view-mode.component';
import { MatDialog } from '@angular/material/dialog';
import { ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { LoyaltyBrandsDialogComponent } from '../../location-loyalty-overview/loyalty-overview-table/loyalty-brands-dialog/loyalty-brands-dialog.component';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { LoyaltyNoParticipationPipe } from 'app/core/features/location-loyalty/pipes/loyalty-no-participation.pipe';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('LocationLoyaltyPanelViewModeComponent', () => {
  let component: LocationLoyaltyPanelViewModeComponent;
  let fixture: ComponentFixture<LocationLoyaltyPanelViewModeComponent>;
  let dialog: MatDialog;
  let dialogOpenSpy: jest.SpyInstance;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [YesNoPipe, LoyaltyNoParticipationPipe, LocationLoyaltyPanelViewModeComponent, LoyaltyBrandsDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialog, useValue: { open: jest.fn() } }
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationLoyaltyPanelViewModeComponent);
    component = fixture.componentInstance;
    dialog = TestBed.inject(MatDialog);
    dialogOpenSpy = jest.spyOn(dialog, 'open');
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should update rightPanelData when rightPanelInfo is set', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = { location: 'Test Location' } as any;
    component.rightPanelInfo = mockPanelData;
    expect(component.rightPanelData).toEqual(mockPanelData);
  });

  it('should open the dialog with correct data when openBrandsDialog is called', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = { location: {brands : 10} } as any;
    component.rightPanelInfo = mockPanelData;
    component.openBrandsDialog();
    expect(dialogOpenSpy).toHaveBeenCalledWith(LoyaltyBrandsDialogComponent, {
      data: mockPanelData.location,
      width: component.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: expect.anything(),
      injector: expect.anything()
    });
  });

  it('should open the loyalty brands dialog when brands count is 0', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = { location: {brands : 0} } as any;
    component.rightPanelInfo = mockPanelData;
    component.openBrandsDialog();
    expect(dialogOpenSpy).toHaveBeenCalledWith(LoyaltyBrandsDialogComponent, {
      data: mockPanelData.location,
      width: component.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: expect.anything(),
      injector: expect.anything()
    });
  });

  it('should display participating partner programs as comma-separated text', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = {
      loyalty: {
        partnerPrograms: [
          { id: 1, code: 'Avios' },
          { id: 3, code: 'KrisFlyer' }
        ],
        id: 1,
        locationId: 100
      },
      location: undefined
    };
    component.rightPanelInfo = mockPanelData;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Participating Partner Program(s):');
    expect(compiled.textContent).toContain('Avios, KrisFlyer');
  });

  it('should render map URLs as links in external platforms section', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = {
      loyalty: {
        openTableId: 'OT123',
        googleMaps: 'https://maps.google.com',
        appleMaps: 'www.maps.apple.com',
        id: 1,
        locationId: 100
      },
      location: undefined
    };
    component.rightPanelInfo = mockPanelData;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('External Platforms');
    expect(compiled.textContent).toContain('OT123');
    expect(compiled.querySelector('a[href^="https://maps.google.com"]')?.textContent?.trim()).toBe('https://maps.google.com');
    expect(compiled.querySelector('a[href^="https://www.maps.apple.com"]')?.textContent?.trim()).toBe('www.maps.apple.com');
  });

  it('should not display preorderUrl when preOrder is false', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = {
      loyalty: {
        preOrder: false,
        preorderUrl: 'https://preorder.com',
        id: 1,
        locationId: 100
      },
      location: undefined
    };
    component.rightPanelInfo = mockPanelData;
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    const preorderUrlElement = compiled.querySelector('a[href*="preorder.com"]');
    expect(preorderUrlElement).toBeFalsy();
  });
});
