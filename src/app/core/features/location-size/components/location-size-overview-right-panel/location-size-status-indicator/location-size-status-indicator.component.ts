import {Component, Input} from '@angular/core';
import {DATA_ACCURACY_STATUS} from 'app/shared/constants/location-size-data-accuracy-status.constants';
import { NgClass } from '@angular/common';
import { MatProgressBar } from '@angular/material/progress-bar';

@Component({
    selector: 'jhi-location-size-status-indicator',
    templateUrl: './location-size-status-indicator.component.html',
    styleUrls: ['./../../../location-size.scss'],
    standalone: true,
    imports: [NgClass, MatProgressBar]
})
export class LocationSizeStatusIndicatorComponent {
    _dataAccuracyStatus: string = DATA_ACCURACY_STATUS.UNVERIFIED;
    _dataAccuracyStatusClass: string = DATA_ACCURACY_STATUS.UNVERIFIED.toLocaleLowerCase();
    @Input() isDialog: boolean = false;
    @Input() isInfo: boolean = false;
    @Input() set dataAccuracyStatus(value: string) {
        this._dataAccuracyStatus = value || this._dataAccuracyStatus;
    }
    @Input() set dataAccuracyStatusClass(value: string) {
        this._dataAccuracyStatusClass = value || this._dataAccuracyStatusClass;
    }
}
