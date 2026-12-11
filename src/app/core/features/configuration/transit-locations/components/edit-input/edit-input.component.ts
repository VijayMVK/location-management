import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NO_CHANGES_TO_BE_SAVED_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { TRANSIT_LOCATION_TYPES_WITH_IATA } from 'app/shared/constants/transit-location-type-options.constants';
import { MatFormField, MatPrefix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-edit-input',
    templateUrl: './edit-input.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatFormField, MatPrefix, MatInput, FormsModule, MatTooltip, MatButton, FaIconComponent]
})
export class EditInputComponent implements OnInit {
    @Input() type: any;
    @Input() set value(val: string) {
        if (this.type && TRANSIT_LOCATION_TYPES_WITH_IATA.map(type => type.name).includes(this.type.name)) {
            if (val.split(' - ').length > 1) {
                const [iataCode, ...terminalNameAsArray] = val.split(' - ');
                const terminalName = terminalNameAsArray.join(' - ');
                this.iataCode = iataCode;
                this.initialValue = this.currentValue = terminalName;
            } else {
                this.iataCode = 'N/A';
                this.initialValue = this.currentValue = val;
            }
        } else {
            this.initialValue = this.currentValue = val;
        }

        this.checkChanges();
    }
    @Output() saveEvent: EventEmitter<any> = new EventEmitter<number>();

    iataCode: string;
    initialValue: string;
    currentValue: string;
    valueChanged: boolean;
    NO_CHANGES_TO_BE_SAVED_TOOLTIP = NO_CHANGES_TO_BE_SAVED_TOOLTIP;
    constructor() {}

    ngOnInit() {
        this.currentValue = this.initialValue;
    }

    checkChanges(): void {
        this.valueChanged = this.initialValue !== this.currentValue;
    }

    onSave(): void {
        let terminalName;
        if (this.type && TRANSIT_LOCATION_TYPES_WITH_IATA.map(type => type.name).includes(this.type.name)) {
            terminalName = `${this.iataCode} - ${this.currentValue}`;
        } else {
            terminalName = this.currentValue;
        }
        this.saveEvent.emit(terminalName);
    }
}
