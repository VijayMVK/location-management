import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserGuideComponent } from './user-guide.component';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { UserGuideService } from '../services/user-guide.service';
import { of, throwError } from 'rxjs';
import { MessageService } from 'primeng/api';

describe('UserGuideComponent', () => {
  let component: UserGuideComponent;
  let fixture: ComponentFixture<UserGuideComponent>;
  let userGuideService: UserGuideService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserGuideComponent],
      providers: [provideHttpClient(), MessageService, UserGuideService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserGuideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    userGuideService = TestBed.inject(UserGuideService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should successfully download User Guide', () => {
    const blob: Blob = new Blob(['content'], {type: 'application/pdf'});
    const response = new HttpResponse({body: blob});
    jest.spyOn(userGuideService, 'downloadUserGuide').mockReturnValue(of(response));
    const savePDFSpy: jest.SpyInstance = jest.spyOn(component, 'savePDF');

    component.downloadUserGuide();

    expect(savePDFSpy).toHaveBeenCalled();
  });

  it('should trigger error when download fails', () => {
    jest.spyOn(userGuideService, 'downloadUserGuide').mockReturnValue(throwError(() => new Error('Error')));
    const onErrorSpy: jest.SpyInstance = jest.spyOn(component, 'onError');

    component.downloadUserGuide();

    expect(onErrorSpy).toHaveBeenCalled();
  });
});
