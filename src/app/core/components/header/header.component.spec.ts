import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderComponent } from './header.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { LockService } from 'app/shared/services/lock.service';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let lockService: LockService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
      imports: [HeaderComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    lockService = TestBed.inject(LockService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate away after releasing locks', () => {
    const deactivateLocksSpy: jest.SpyInstance = jest.spyOn(lockService, 'deactivateAllLocks').mockReturnValue(of(null));

    component.navigate();

    expect(deactivateLocksSpy).toHaveBeenCalledTimes(1);
  });
});
