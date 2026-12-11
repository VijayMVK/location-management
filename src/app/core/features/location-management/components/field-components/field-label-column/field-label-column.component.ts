import { NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { FieldLabelWithMandatoryStarPipe } from 'app/shared/pipes/field-label-with-mandatory-star.pipe';
import { LocationHistoryClassPipe } from 'app/shared/pipes/location-history-class.pipe';
import { LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';

/**
 * Reusable label column used in every location-management section template.
 *
 * Slots:
 * - `[fieldLabelBefore]` – projected between the info icon and the field label
 *   (e.g. the shop-size icon in the characteristics section).
 * - `[fieldLabelAfter]` – projected after the field label
 *   (e.g. the recommendation warning icon in the add-edit default section).
 *
 * Inputs:
 * - `field` – the form-field metadata (required).
 * - `tooltipClickHandler` – optional callback rendered as a "launch" icon instead
 *   of the standard "info" icon (used when `field.extendedTooltip` is set).
 *
 * Output:
 * - `openHistoryPopUp` – emits the field when the history icon is clicked.
 */
@Component({
	selector: 'app-field-label-column',
	standalone: true,
	host: {
		class: 'col-6 col-lg-4 col-xl-3 ps-2 d-flex mt-1 align-items-end',
		'[class.mb-2]': "field?.inputType === 'radio'",
	},
	imports: [
		NgClass,
		MatIconModule,
		MatTooltipModule,
		FieldLabelWithMandatoryStarPipe,
		LocationHistoryClassPipe,
	],
	templateUrl: './field-label-column.component.html',
})
export class FieldLabelColumnComponent {
	@Input({ required: true }) field!: LocationAddEditFormField;
    
	@Output() openHistoryPopUp = new EventEmitter<LocationAddEditFormField>();

	readonly store = inject(LocationManagementAddEditStoreService);
}
