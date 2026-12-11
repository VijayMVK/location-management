import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { OnPreventTypingOverMaxSizePayload } from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { VariableInputTooltipPipe } from '../../../../../../shared/pipes/variable-input-tooltip.pipe';
import { BaseMatInputFieldDirective } from '../base-mat-input-field.directive';

@Component({
	selector: 'app-default-input-field',
	standalone: true,
	imports: [
		MatFormFieldModule,
		MatButtonModule,
		MatInputModule,
		MatIconModule,
		MatTooltipModule,
		ReactiveFormsModule,
		//
		PlaceholderPipe,
		VariableInputTooltipPipe,
	],
	templateUrl: './default-input-field.component.html',
	styleUrl: './default-input-field.component.scss',
})
export class DefaultInputFieldComponent extends BaseMatInputFieldDirective {
	@Input() canSwitchInputType = false;

	@Output() switchInputType = new EventEmitter<MouseEvent>();
	@Output() preventTypingOverMaxSize = new EventEmitter<OnPreventTypingOverMaxSizePayload>();
}
