import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatMenuModule } from '@angular/material/menu';
import { CompanyManagementOverviewActionsComponent } from './company-management-overview-actions.component';
import { CompanyManagementOverviewService } from '../../../services/company-management-overview.service';
import { CompanyManagementOverviewDataService } from '../../../services/company-management-overview-data.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

jest.mock('file-saver', () => ({
  saveAs: jest.fn()
}));

describe('CompanyManagementOverviewActionsComponent', () => {
  let component: CompanyManagementOverviewActionsComponent;
  let fixture: ComponentFixture<CompanyManagementOverviewActionsComponent>;
  let mockOverviewService: any;
  let mockDataService: any;
  let mockParsingService: any;
  let mockDialogRef: any;

  beforeEach(async () => {
    mockDialogRef = {
      close: jest.fn()
    };

    mockOverviewService = {
      exportStandardView: jest.fn(),
      exportDetailedView: jest.fn()
    };

    mockDataService = {
      getTableData: jest.fn()
    };

    mockParsingService = {
      openParsingInProgressDialog: jest.fn().mockReturnValue(mockDialogRef)
    };

    await TestBed.configureTestingModule({
      imports: [CompanyManagementOverviewActionsComponent, MatMenuModule],
      providers: [
        { provide: CompanyManagementOverviewService, useValue: mockOverviewService },
        { provide: CompanyManagementOverviewDataService, useValue: mockDataService },
        { provide: ParsingInProgressService, useValue: mockParsingService },
        SelectionService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { params: of({}) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyManagementOverviewActionsComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to table data on init', () => {
    const mockResponse = {
      exportParams: { filters: [] },
      gridHasRows: true
    };
    mockDataService.getTableData.mockReturnValue(of(mockResponse));

    component.ngOnInit();

    expect(mockDataService.getTableData).toHaveBeenCalled();
    expect(component.exportParams).toEqual(mockResponse.exportParams);
    expect(component.gridHasRows).toBe(true);
  });

  it('should export Excel file', () => {
    const saveAs = require('file-saver').saveAs;
    const headers = new Map([['filename', 'export.xlsx']]);
    const mockResponse = {
      body: 'mock content',
      headers: {
        get: (key: string) => headers.get(key)
      }
    };

    component.exportParams = { test: true };
    mockOverviewService.exportStandardView.mockReturnValue(of(mockResponse));

    component.exportExcel('exportStandardView');

    expect(mockOverviewService.exportStandardView).toHaveBeenCalledWith(component.exportParams);
    expect(saveAs).toHaveBeenCalledWith(expect.any(Blob), 'export.xlsx');
  });
});
