import { inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { HelperService } from 'app/core/services/helper.service';
import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationProfile } from 'app/shared/models/location-profile.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { isDataEqual } from 'app/shared/utils/data-equality.util';
import { BehaviorSubject, debounceTime, distinctUntilChanged, map } from 'rxjs';
import { LocationFormService } from '../../services/location-form.service';
import { LocationManagementFormHelper as FormHelper } from '../../services/location-management-form.helper';
import { LocationManagementHistoryDialogService } from '../../services/location-management-history-dialog.service';
import { LocationManagementMandatoryService } from '../../services/location-management-mandatory.service';
import { LocationManagementPermissionsService } from '../../services/location-management-permissions.service';
import { IRowError } from 'app/shared/models/row-error.model';
import { AbstractControl } from '@angular/forms';

export class BaseLocationManagementAddEditStoreService {
	readonly requestData = signal<ILocationDetails>({});
	readonly profile = signal<ILocationProfile | undefined>(undefined);
	readonly locationId = signal<number | undefined>(undefined);
	readonly isLocationSupervisor = signal<boolean>(false);
	readonly formErrors = signal<IRowError[]>([]);
	fields: LocationAddEditFormField[] = [];

	setFields(fields: LocationAddEditFormField[]): void {
		this.fields = fields || [];
	}

	setRequestData(data: ILocationDetails) {
		this.requestData.set(data);
	}

	setProfile(profile: ILocationProfile | undefined): void {
		this.profile.set(profile);
	}

	setLocationId(locationId: number | undefined): void {
		this.locationId.set(locationId);
	}

	setIsLocationSupervisor(isLocationSupervisor: boolean) {
		this.isLocationSupervisor.set(isLocationSupervisor);
	}

	setFormErrors(errors: IRowError[]) {
		this.formErrors.set(errors);
	}

	updateRequestData(partial: Partial<ILocationDetails>): void {
		this.requestData.update(current => ({ ...current, ...partial }));
	}

	reset() {
		this.requestData.set({});
		this.profile.set(undefined);
		this.locationId.set(undefined);
		this.isLocationSupervisor.set(false);
		this.formErrors.set([]);
		this.fields = [];
	}

	isLocationExistent(): boolean {
		return !!this.locationId();
	}

	isMarkedAsDisabledInProfile(field: LocationAddEditFormField): boolean {
		return this.profile()?.disabledFields?.includes(field?.field);
	}

	isFormInFinalStatus(): boolean {
		return LocationFormService.isFormInFinalStatus(this.requestData());
	}

	isFixedAttributeField(field: LocationAddEditFormField): boolean {
		if (this.isLocationSupervisor() || !field?.field || !this.requestData()?.fixedAttributes?.length) {
			return false;
		}

		const fieldTokens = FormHelper.getFieldMatchingTokens(field);
		return this.requestData()
			.fixedAttributes?.map(attr => FormHelper.normalizeAttributeToken(attr))
			?.some(attrToken => fieldTokens?.includes(attrToken));
	}

	isControlFixed(controlName: string): boolean {
        const destinationField = FormHelper.findFieldByControlName(controlName, this.fields);
        if (destinationField) {
            return this.isFixedAttributeField(destinationField);
        }

        const controlToken = FormHelper.normalizeAttributeToken(controlName);
        return this.requestData()?.fixedAttributes
            ?.map(attr => FormHelper.normalizeAttributeToken(attr))
            ?.includes(controlToken);
    }

	setControlValueIfAllowed(
        control: AbstractControl | null,
        controlName: string,
        value: unknown,
        options?: { emitEvent?: boolean; onlySelf?: boolean }
    ): void {
        if (!control || !this.canProgrammaticallySetControl(controlName)) {
            return;
        }
        control.setValue(value, options);
    }

	canProgrammaticallySetControl(controlName: string): boolean {
        const destinationField = FormHelper.findFieldByControlName(controlName, this.fields);
        return !destinationField || !this.isFixedAttributeField(destinationField);
    }
}

@Injectable({
	providedIn: 'root',
})
export class LocationManagementAddEditStoreService extends BaseLocationManagementAddEditStoreService {
	readonly isLocationStatusClosed = signal<boolean>(false);

	/**
	 * Observable that emits whenever requestData actually changes (not just signal updates).
	 * Includes:
	 * - Safe equality comparison (referential + property-level)
	 * - Debounced by 180ms
	 * Use this to react to meaningful state changes in a debounced manner.
	 */
	readonly requestDataChanged$ = toObservable(this.requestData).pipe(
		debounceTime(180),
		distinctUntilChanged((prev, curr) => isDataEqual(prev, curr)),
	);
	readonly locationStatusChanged$ = new BehaviorSubject<string | ILookup | undefined>(undefined);

	private readonly locationPermissionsService = inject(LocationManagementPermissionsService);
	private readonly locationManagementMandatoryService = inject(LocationManagementMandatoryService);

	constructor() {
		super();

		this.requestDataChanged$
			.pipe(
				map(requestData => requestData?.locationStatus),
				distinctUntilChanged((prev, curr) => isDataEqual(prev, curr)),
				takeUntilDestroyed(),
			)
			.subscribe(locationStatus => {
				locationStatus =
					locationStatus && typeof locationStatus === 'object'
						? HelperService.getLookupCode(locationStatus)
						: locationStatus;
				this.isLocationStatusClosed.set(locationStatus === LOCATION_STATUS.CLOSED);
				this.locationStatusChanged$.next(locationStatus);
			});
	}

	isShopSizeDisabled(): boolean {
        const isDisabled = this.isLocationStatusClosed() && !this.isLocationSupervisor();
        return isDisabled;
    }

	isMandatoryStarDisplayed(field: LocationAddEditFormField): boolean {
		if (this.profile()?.requiredFields.includes(field.field)) {
			return true;
		} else {
			return this.locationManagementMandatoryService.isFieldMandatory(field, this.requestData());
		}
	}

	isHistoryVisible(): boolean {
		return this.isLocationExistent() && this.hasHistoryAuthority() && this.isFormInFinalStatus();
	}

	private hasHistoryAuthority(): boolean {
		const role = this.locationPermissionsService.getMostPermissiveRoleAvailable()?.value;
		return LocationManagementHistoryDialogService.hasHistoryAuthorities(role);
	}
}
