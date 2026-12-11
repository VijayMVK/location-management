import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClearSelectionComponent } from './clear-selection.component';
import { SelectionService } from 'app/shared/services/selection.service';

describe('ClearSelectionComponent', () => {
  let component: ClearSelectionComponent;
  let fixture: ComponentFixture<ClearSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClearSelectionComponent],
      providers: [SelectionService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClearSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
