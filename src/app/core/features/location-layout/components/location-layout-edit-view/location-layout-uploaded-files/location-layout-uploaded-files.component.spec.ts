import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutUploadedFilesComponent } from './location-layout-uploaded-files.component';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';

 
describe('LocationLayoutUploadedFilesComponent', () => {
  let component: LocationLayoutUploadedFilesComponent;
  let fixture: ComponentFixture<LocationLayoutUploadedFilesComponent>;
  let serviceMock: jest.Mocked<LocationLayoutEditViewDataService>;
 
  beforeEach(async () => {
    serviceMock = {
      setSelectedFiles: jest.fn()
    } as any;
 
    await TestBed.configureTestingModule({
      imports: [LocationLayoutUploadedFilesComponent],
      providers: [
        { provide: LocationLayoutEditViewDataService, useValue: serviceMock }
      ]
    }).compileComponents();
 
    fixture = TestBed.createComponent(LocationLayoutUploadedFilesComponent);
    component = fixture.componentInstance;
  });
 
  it('should create the component', () => {
    expect(component).toBeDefined();
  });
 
  it('should bind @Input() values correctly', () => {
    const fakeVersion = { version: 'v1.0' } as unknown as ILayoutVersion;
    component.viewMode = 'list';
    component.selectedLayout = fakeVersion;
    component.isPageInEditMode = true;
 
    expect(component.viewMode).toBe('list');
    expect(component.selectedLayout).toBe(fakeVersion);
    expect(component.isPageInEditMode).toBe(true);
  });
 
  it('should forward received files to the service', () => {
    const testFiles: ILayoutFile[] = [
      { name: 'file1.png', url: 'a' } as any,
      { name: 'file2.png', url: 'b' } as any
    ];
 
    component.receiveSelectedFiles(testFiles);
 
    expect(serviceMock.setSelectedFiles).toHaveBeenCalledTimes(1);
    expect(serviceMock.setSelectedFiles).toHaveBeenCalledWith(testFiles);
  });
});