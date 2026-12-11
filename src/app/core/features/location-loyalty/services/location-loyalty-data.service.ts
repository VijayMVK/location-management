import { Injectable, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { FormGroup } from '@angular/forms';
import { GenericDataService } from 'app/shared/services/generic-data-service';

@Injectable()
export class LocationLoyaltyDataService extends GenericDataService {
  private readonly rightPanelSelection: Subject<ILoyaltyRightPanelSelection> = new Subject();
  private readonly loyaltyForm: Subject<FormGroup> = new Subject();
  private readonly exportParamsSignal = signal(null);

  getRightPanelSelection(): Observable<ILoyaltyRightPanelSelection> {
    return this.rightPanelSelection.asObservable();
  }

  setRightPanelSelection(value: ILoyaltyRightPanelSelection): void {
    return this.rightPanelSelection.next(value);
  }

  getLoyaltyForm(): Observable<FormGroup> {
    return this.loyaltyForm.asObservable();
  }

  setLoyaltyForm(formGroup: FormGroup): void {
    this.loyaltyForm.next(formGroup);
  }

  getExportParams() {
    return this.exportParamsSignal.asReadonly();
  }

  setExportParams(exportParamsValue): void {
    this.exportParamsSignal.set(exportParamsValue);
  }
}
