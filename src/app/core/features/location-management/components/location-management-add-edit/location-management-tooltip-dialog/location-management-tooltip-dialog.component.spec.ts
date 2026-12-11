import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LocationManagementTooltipDialogComponent } from './location-management-tooltip-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ITooltipDialogData } from 'app/shared/models/tooltip-dialog-data.model';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

describe('LocationManagementTooltipDialogComponent', () => {
  let component: LocationManagementTooltipDialogComponent;
  let fixture: ComponentFixture<LocationManagementTooltipDialogComponent>;
  let dialogData: ITooltipDialogData = {tooltips: [],field: {label: 'Field Label'}};
  let dialogRefSpy: { close: jest.Mock };

  beforeEach(async () => {
    dialogRefSpy = { close: jest.fn() };
    await TestBed.configureTestingModule({
      imports: [LocationManagementTooltipDialogComponent, FontAwesomeModule, BrowserAnimationsModule],
      providers: [{provide:  MatDialogRef, useValue: dialogRefSpy}, {provide: MAT_DIALOG_DATA, useValue: dialogData}]
    })
    .compileComponents();

    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faCheck);

    fixture = TestBed.createComponent(LocationManagementTooltipDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should map tooltips on init', () => {
    const mockTooltips = [
      { code: 'code1', definition: String.raw`definition1\nline2` },
      { code: 'code2', definition: String.raw`definition2\nline2` },
      { code: 'code3', definition: 'definition3' }
    ];
    dialogData.tooltips = mockTooltips;
    component.ngOnInit();
    expect(component.tooltips).toEqual([
      { code: 'code1', definitions: ['definition1', 'line2'] },
      { code: 'code2', definitions: ['definition2', 'line2'] },
      { code: 'code3', definitions: ['definition3'] }
    ]);
    expect(component.selectedCode).toEqual('');
  });

  it('should track by title', () => {
    const item = { code: 'testCode' };
    const index = 0;
    expect(component.trackByTitle(index, item)).toBe('testCode');
  });

  it('should stop event propagation and call selectTooltip with correct code', () => {
    const selectTooltipSpy = jest.spyOn(component, 'selectTooltip');
    const mockEvent = {
      stopPropagation: jest.fn()
    } as unknown as MouseEvent;
    const mockCode = 'TestCode';
    component.onSelectClick(mockEvent, mockCode);
    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(selectTooltipSpy).toHaveBeenCalledWith(mockCode);
  });
});
