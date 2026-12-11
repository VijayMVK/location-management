import { inject, Injectable } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { CompanyManagementEditabilityService } from 'app/core/features/company-management/services/company-management-editability.service';
import { LocationManagementAddEditStoreService } from 'app/core/features/location-management/components/location-management-add-edit/location-management-add-edit.store.service';
import parsePhoneNumberFromString from 'libphonenumber-js';

@Injectable({
	providedIn: 'root',
})
export class CommonValidatorsService {
	private readonly store = inject(LocationManagementAddEditStoreService);

	constructor() {}

	phoneNumberValidator(service: CompanyManagementEditabilityService) {
		return (control: AbstractControl) => {
			if (!control.value) {
				return null;
			}

			const requestData = service.getRequestData();

			return CommonValidatorsService.checkPhoneValidation(control, requestData);
		};
	}

	locationPhoneNumberValidator() {
		return (control: AbstractControl) => {
			if (!control.value) {
				return null;
			}

			const requestData = this.store.requestData();

			return CommonValidatorsService.checkPhoneValidation(control, requestData);
		};
	}

	static checkPhoneValidation(
		control: AbstractControl,
		requestData: any,
	): { [key: string]: boolean } | null {
		let phoneNumber = control.value.number ?? control.value;
		const countryCode = control.value.countryCode ?? requestData?.country?.code;
		phoneNumber = phoneNumber.startsWith(requestData?.contactNumberPrefix)
			? phoneNumber.replace(requestData?.contactNumberPrefix, '')
			: phoneNumber;
		const parsedNumber = parsePhoneNumberFromString(phoneNumber, countryCode);
		const phoneNumberRegex: RegExp = /^\+?\d+$/;
		if (!phoneNumber || !phoneNumberRegex.test(phoneNumber) || !parsedNumber?.isValid()) {
			return { invalidPhone: true };
		}
		return null;
	}
}
