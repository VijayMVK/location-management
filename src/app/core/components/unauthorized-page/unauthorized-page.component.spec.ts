import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnauthorizedPageComponent } from './unauthorized-page.component';

describe('UnauthorizedPageComponent', () => {
  let component: UnauthorizedPageComponent;
  let fixture: ComponentFixture<UnauthorizedPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnauthorizedPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UnauthorizedPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call redirectToLogin() when the button is clicked', () => {
    jest.spyOn(component, 'redirectToLogin');

    const button = fixture.nativeElement.querySelector('button');
    button.click();

    expect(component.redirectToLogin).toHaveBeenCalled();
  });
});
