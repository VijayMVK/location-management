import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationSizeTrafficLightComponent } from './location-size-traffic-light.component';

describe('LocationSizeTrafficLightComponent', () => {
  let component: LocationSizeTrafficLightComponent;
  let fixture: ComponentFixture<LocationSizeTrafficLightComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationSizeTrafficLightComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LocationSizeTrafficLightComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
