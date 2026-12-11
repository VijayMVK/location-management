import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faCopy, faSave } from '@fortawesome/free-solid-svg-icons';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';
import { IOrganicGrowthGeneralInfo, IPanel } from 'app/shared/models/organic-growth-general-info.model';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { of } from 'rxjs';
import { OrganicGrowthOverviewDataService } from '../../services/organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { OrganicGrowthOverviewRightPanelComponent } from './organic-growth-overview-right-panel.component';
import { IOrganicGrowthRightPanelResponse } from 'app/core/features/organic-growth/models/organic-growth-right-panel-response.model';

describe('OrganicGrowthOverviewRightPanel Wrapper Component', () => {
  @Component({
    selector: 'test-component-wrapper',
    template: `
      <jhi-organic-growth-overview-right-panel
        [panelData]="panelData">
      </jhi-organic-growth-overview-right-panel>
    `,
    standalone: true,
    imports: [OrganicGrowthOverviewRightPanelComponent, ScopePipe, MatTooltipModule, MatIconModule, YesNoPipe]
  })
  class TestWrapperComponent {
    panelData: IPanel = { id: 1, mode: RIGHT_PANEL_OPENING_MODS.VIEW };
  }

  let component: TestWrapperComponent;
  let fixture: ComponentFixture<TestWrapperComponent>;
  let organicGrowthOverviewService: OrganicGrowthOverviewService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        OrganicGrowthOverviewRightPanelComponent,
        TestWrapperComponent,
        ScopePipe,
         MatTooltipModule,
        MatIconModule,
        YesNoPipe,
        FontAwesomeModule,
        NoopAnimationsModule
      ],
      providers: [
        OrganicGrowthOverviewService,
        OrganicGrowthOverviewDataService,
        { provide: MatDialog, useValue: { open: jest.fn() } },
        provideHttpClient(), provideHttpClientTesting()
      ]
    }).compileComponents();

    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faBan, faCopy, faSave);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TestWrapperComponent);
    component = fixture.componentInstance;
    organicGrowthOverviewService = TestBed.inject(OrganicGrowthOverviewService);
  });

  it('should not set adjustment reason in edit mode', () => {
    const rightPanelComponent: OrganicGrowthOverviewRightPanelComponent =
      fixture.debugElement.children[0].componentInstance;
    rightPanelComponent.ngOnInit();

    const ogGeneralInfo: IOrganicGrowthGeneralInfo = { id: 1, reason: null };
    component.panelData = { id: 1, mode: RIGHT_PANEL_OPENING_MODS.EDIT };
    const resp: IOrganicGrowthRightPanelResponse = {organicGrowthStageDTO: ogGeneralInfo, locationRelations: {}};
    jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthById')
      .mockReturnValue(of(resp));

    fixture.detectChanges();

    expect(rightPanelComponent.adjustmentReason).toBeUndefined();
  });

  it('should set adjustment reason as code only when description is missing', () => {
    const rightPanelComponent: OrganicGrowthOverviewRightPanelComponent =
      fixture.debugElement.children[0].componentInstance;
    rightPanelComponent.ngOnInit();

    const adjustmentReasonCode = 'code';
    const ogGeneralInfo: IOrganicGrowthGeneralInfo = {
      id: 1,
      reason: { id: 1, adjustmentReasonCode, adjustmentReasonDescription: null, direction: ReasonDirection.COUNTRY}
    };
    component.panelData = { id: 1, mode: RIGHT_PANEL_OPENING_MODS.VIEW };
    const resp: IOrganicGrowthRightPanelResponse = {organicGrowthStageDTO: ogGeneralInfo, locationRelations: {}};
    jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthById')
      .mockReturnValue(of(resp));

    fixture.detectChanges();

    expect(rightPanelComponent.adjustmentReason).toEqual(adjustmentReasonCode);
  });

  it('should set adjustment reason as code - description only when both are present', () => {
    const rightPanelComponent: OrganicGrowthOverviewRightPanelComponent =
      fixture.debugElement.children[0].componentInstance;
    rightPanelComponent.ngOnInit();

    const adjustmentReasonCode = 'code';
    const adjustmentReasonDescription = 'description';
    const ogGeneralInfo: IOrganicGrowthGeneralInfo = {
      id: 1,
      reason: { id: 1, adjustmentReasonCode, adjustmentReasonDescription, direction: ReasonDirection.COUNTRY }
    };
    const resp: IOrganicGrowthRightPanelResponse = {organicGrowthStageDTO: ogGeneralInfo, locationRelations: {}};
    component.panelData = { id: 1, mode: RIGHT_PANEL_OPENING_MODS.VIEW };
    jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthById')
      .mockReturnValue(of(resp));

    fixture.detectChanges();

    expect(rightPanelComponent.adjustmentReason)
      .toEqual(`${adjustmentReasonCode} - ${adjustmentReasonDescription}`);
  });
});
