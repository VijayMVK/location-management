import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadUserGuideComponent } from './upload-user-guide.component';
import { provideHttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { throwError, of } from 'rxjs';
import { UserGuideMainPageService } from 'app/core/features/configuration/user-guide/services/user-guide-main-page.service';
import { UserGuideDataService } from 'app/core/features/configuration/user-guide/services/user-guide-data.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { AlertService } from 'app/core/services/alert.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

describe('UploadUserGuideComponent', () => {
  let component: UploadUserGuideComponent;
  let fixture: ComponentFixture<UploadUserGuideComponent>;
  let parsingInProgressService: ParsingInProgressService;
  let userGuideMainPageService: UserGuideMainPageService;
  let userGuideDataService: UserGuideDataService;
  let alertService: AlertService;

  const file = new File(["userGuide"], "userGuide.pdf", {
    type: "application/pdf",
  });
  const fileSelectedEvent: Event = {
    target: {
      files: [file]
    }
  } as any;
  const fileDroppedDragEvent: DragEvent = {
    preventDefault: jest.fn(),
    dataTransfer: {
      files: [file]
    }
  } as any;
  const fileReaderMock = {
    readAsDataURL: jest.fn(),
    onload: jest.fn(),
    result: 'data:base64,some-content'
  } as unknown as FileReader;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadUserGuideComponent, MatIconModule, MatButtonModule],
      providers: [
        UploadUserGuideComponent,
        UserGuideMainPageService,
        UserGuideDataService,
        ParsingInProgressService,
        AlertService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    parsingInProgressService = TestBed.inject(ParsingInProgressService);
    userGuideMainPageService = TestBed.inject(UserGuideMainPageService);
    userGuideDataService = TestBed.inject(UserGuideDataService);
    alertService = TestBed.inject(AlertService);
    fixture = TestBed.createComponent(UploadUserGuideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeEach(() => {
    jest.spyOn(parsingInProgressService, 'openParsingInProgressDialog').mockImplementation(() => { });
    jest.spyOn(parsingInProgressService, 'closeParsingInProgressDialog').mockImplementation(() => { });
    jest.spyOn(globalThis as any, 'FileReader').mockImplementation(() => fileReaderMock);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set dragActive to true when calling onDragOver', () => {
    const event: any = {
      preventDefault: jest.fn()
    };

    component.onDragOver(event);

    expect(component.dragActive).toBe(true);
  });

  it('should set dragActive to false when calling onDragLeave', () => {
    const event: any = {
      preventDefault: jest.fn()
    };
    component.dragActive = true;

    component.onDragLeave(event);

    expect(component.dragActive).toBe(false);
  });

  it('should successfully upload file on drop', () => {
    jest.spyOn(userGuideMainPageService, 'uploadUserGuide').mockReturnValue(of(null));
    const successSpy: jest.SpyInstance = jest.spyOn(alertService, 'success');
    const refreshTableSpy: jest.SpyInstance = jest.spyOn(userGuideDataService, 'refreshTable');
    fileReaderMock.onload({} as any);

    component.onDrop(fileDroppedDragEvent);

    expect(successSpy).toHaveBeenCalled();
    expect(refreshTableSpy).toHaveBeenCalled();
  });

  it('should throw error when upload fails on drop', () => {
    jest.spyOn(userGuideMainPageService, 'uploadUserGuide').mockImplementation(() => throwError(() => new Error('Error')));
    const errorSpy: jest.SpyInstance = jest.spyOn(alertService, 'error');
    fileReaderMock.onload({} as any);

    component.onDrop(fileDroppedDragEvent);

    expect(errorSpy).toHaveBeenCalled();
  });

  it('should successfully upload file on select', () => {
    jest.spyOn(userGuideMainPageService, 'uploadUserGuide').mockReturnValue(of(null));
    const successSpy: jest.SpyInstance = jest.spyOn(alertService, 'success');
    const refreshTableSpy: jest.SpyInstance = jest.spyOn(userGuideDataService, 'refreshTable');
    fileReaderMock.onload({} as any);

    component.onFileSelected(fileSelectedEvent);

    expect(successSpy).toHaveBeenCalled();
    expect(refreshTableSpy).toHaveBeenCalled();
  });

  it('should throw error when upload fails on select', () => {
    jest.spyOn(userGuideMainPageService, 'uploadUserGuide').mockImplementation(() => throwError(() => new Error('Error')));
    const errorSpy: jest.SpyInstance = jest.spyOn(alertService, 'error');
    fileReaderMock.onload({} as any);

    component.onFileSelected(fileSelectedEvent);

    expect(errorSpy).toHaveBeenCalled();
  });
});
