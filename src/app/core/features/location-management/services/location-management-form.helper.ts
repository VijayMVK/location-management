import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { TBC, TBC0 } from 'app/shared/constants/location-management-form-fields.constants';
import { BUSINESS_TYPE, TAXATION_TYPE } from 'app/shared/constants/location-management-form.constants';
import { CFIN_CODE_NOT_ASSIGNED, LOCAL_SITE_CODE_NOT_ASSIGNED, SAP_SITE_CODE_NOT_ASSIGNED } from 'app/shared/constants/location-management-messages.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationRelationsObject } from 'app/shared/models/location-relation-object.model';
import { ILocationRelation } from 'app/shared/models/location-relation.model';

export class LocationManagementFormHelper {
    static createLowerToOriginalMap(fieldNames: string[]): Map<string, string> {
        const map = new Map<string, string>();
        for (const name of fieldNames) {
            map.set(String(name).toLowerCase(), name);
        }
        return map;
    }

	static getFieldMatchingTokens(field: LocationAddEditFormField): string[] {
		const uniqueTokens = new Set<string>();
		for (const token of [field?.field, field?.formControlName, field?.label]) {
			const normalized = this.normalizeAttributeToken(token);
			if (normalized) {
				uniqueTokens.add(normalized);
			}
		}
		return Array.from(uniqueTokens);
	}

    static getFilteredValidationErrors(
        validationErrors: { [key: string]: string },
        lowerToOriginal: Map<string, string>
    ): { [key: string]: string } {
        const filtered: { [key: string]: string } = {};

        for (const [key, value] of Object.entries(validationErrors)) {
            const lowerKey = String(key || '').toLowerCase();
            if (!lowerKey) continue;

            const exactMatch = lowerToOriginal.get(lowerKey);
            if (exactMatch) {
                filtered[exactMatch] = value;
                continue;
            }

            const includesMatch = this.findIncludesMatch(lowerKey, lowerToOriginal);
            if (includesMatch) {
                filtered[includesMatch] = value;
            }
        }

        return filtered;
    }
    
    static decideGroup(companyGroup: string, locationGroup: string): string {
        return (companyGroup === locationGroup || !locationGroup) ? companyGroup: locationGroup;
    }

    private static findIncludesMatch(lowerKey: string, lowerToOriginal: Map<string, string>): string | null {
        for (const fname of lowerToOriginal.keys()) {
            if (lowerKey.includes(fname)) {
                return lowerToOriginal.get(fname);
            }
        }
        return null;
    }

	static normalizeAttributeToken(value: string | null | undefined): string {
		if (!value) {
			return '';
		}
		return Array.from(value.trim().toLowerCase())
			.filter(char => /[a-z0-9]/.test(char))
			.join('');
	}

    private static findFieldForFixedAttribute(normalizedAttribute: string, fields: LocationAddEditFormField[]): LocationAddEditFormField | null {
        if (!normalizedAttribute || !fields?.length) {
            return null;
        }

        for (const field of fields) {
            if (this.getFieldMatchingTokens(field)?.includes(normalizedAttribute)) {
                return field;
            }

            const matchedSubField = field?.subFields?.find(subField =>
                this.getFieldMatchingTokens(subField)?.includes(normalizedAttribute)
            );

            if (matchedSubField) {
                return matchedSubField;
            }
        }

        return null;
    }

    static findFieldByControlName(controlName: string, fields: LocationAddEditFormField[]): LocationAddEditFormField | null {
        if (!controlName || !fields?.length) {
            return null;
        }

        const normalizedControlName = this.normalizeAttributeToken(controlName);
        for (const field of fields) {
            if (this.getFieldMatchingTokens(field)?.includes(normalizedControlName)) {
                return field;
            }

            const matchedSubField = field?.subFields?.find(subField =>
                this.getFieldMatchingTokens(subField)?.includes(normalizedControlName)
            );
            if (matchedSubField) {
                return matchedSubField;
            }
        }

        return null;
    }

    static resolveFixedAttributeControl(attribute: string, addEditForm: FormGroup, fields: LocationAddEditFormField[]): AbstractControl | null {
        const normalizedAttribute = this.normalizeAttributeToken(attribute);
        const directControl = this.findControlByName(addEditForm, attribute);
        if (directControl) {
            return directControl;
        }

        const resolvedField = this.findFieldForFixedAttribute(normalizedAttribute, fields);
        if (resolvedField?.formControl) {
            return resolvedField.formControl;
        }

        return this.findControlByName(addEditForm, normalizedAttribute);
    }

    static normalizeRelationsForSave<T extends {
        locationRelations?: ILocationRelationsObject;
        predecessor?: ILocationRelation[];
        successor?: ILocationRelation[];
        parent?: ILocationRelation[];
        children?: ILocationRelation[];
    }>(data: T): {
        dataWithoutFlattenedRelations: Omit<T, 'locationRelations' | 'predecessor' | 'successor' | 'parent' | 'children'>;
        locationRelations?: ILocationRelationsObject;
    } {
        const { locationRelations, predecessor, successor, parent, children, ...dataWithoutFlattenedRelations } = data;
        const hasFlattenedRelations = !!(predecessor || successor || parent || children);
        const normalized: ILocationRelationsObject | undefined = locationRelations ?? (hasFlattenedRelations ? {
            ...(predecessor ? { predecessor } : {}),
            ...(successor ? { successor } : {}),
            ...(parent ? { parent } : {}),
            ...(children ? { children } : {}),
        } : undefined);

        return { dataWithoutFlattenedRelations, locationRelations: normalized };
    }

    static normalizeWsrl3ForSave(data: ILocationDetails): void {
        if (data.wsrl3?.wsrl3Main === ';;') {
            data.wsrl3.wsrl3Main = null;
        }
    }
    static getInitialInputTypeByField(field: LocationAddEditFormField): string {
        if (field?.field === 'localShopCode') {
            return 'dropdown';
        }
        return null;
    }

    static updateFieldWarnings(addEditForm: FormGroup, requestData: ILocationDetails, fields: LocationAddEditFormField[]): void {
        const warningsMap = new Map(Object.entries(requestData?.fieldsWithWarnings || {}));
        
        if (!fields) {
            return;
        }

        for (const field of fields) {
            field.warning = this.getFieldWarning(field, warningsMap, addEditForm, requestData);
        }
    }

    private static getFieldWarning(field: LocationAddEditFormField, warningsMap: Map<string, string>, addEditForm: FormGroup, requestData: ILocationDetails): string | null {
        const mappedWarning = warningsMap.get(field.field);
        if (mappedWarning) {
            return mappedWarning;
        }

        if (field.field === 'hfmShopCode') {
            return this.getWarningMessage(addEditForm, requestData);
        }

        return this.getApprovePlaceholderWarning(field, addEditForm, requestData);
    }

    private static getApprovePlaceholderWarning(field: LocationAddEditFormField, addEditForm: FormGroup, requestData: ILocationDetails): string | null {
        switch (field.field) {
            case 'sapSiteCode': {
                if (!requestData?.alreadyInSubmitStatus) {
                    return '';
                }
                const sapSiteCodeCtrl = addEditForm?.controls?.['sapSiteCode'];
                return sapSiteCodeCtrl?.value === TBC0 ? SAP_SITE_CODE_NOT_ASSIGNED : '';
            }
            case 'localShopCode': {
                if (!requestData?.alreadyInSubmitStatus) {
                    return '';
                }
                const localShopCodeCtrl = addEditForm?.controls?.['localShopCode'];
                return localShopCodeCtrl?.value === TBC ? LOCAL_SITE_CODE_NOT_ASSIGNED : '';
            }
            default:
                return null;
        }
    }

    static getPreselectValueForNorthAmerica(businessTypeValue: string, taxationTypeValue: string): string | undefined {
        if (businessTypeValue === BUSINESS_TYPE.FB) {
            return BUSINESS_TYPE.FB;
        }
        
        if (businessTypeValue === BUSINESS_TYPE.RETAIL && taxationTypeValue) {
            if (taxationTypeValue === TAXATION_TYPE.DUTY_PAID) {
                return 'Convenience';
            }
            if (taxationTypeValue === TAXATION_TYPE.DUTY_FREE) {
                return 'Travel Retail';
            }
        }
        
        return undefined;
    }

    private static getWarningMessage(addEditForm: FormGroup, requestData: ILocationDetails): string {
        const cfinUnknownCtrl = addEditForm.controls['cfinUnknown'];
        return cfinUnknownCtrl.value && requestData.alreadyInSubmitStatus ? CFIN_CODE_NOT_ASSIGNED : '';
    }

    static clearWalkthroughWhenNotApplicable(walkthroughCtrl: AbstractControl): void {
        const wasDisabled = walkthroughCtrl.disabled;
        if (wasDisabled) {
            walkthroughCtrl.enable({ emitEvent: false });
        }
        walkthroughCtrl.setValue(null, { emitEvent: false });
        if (wasDisabled) {
            walkthroughCtrl.disable({ emitEvent: false });
        }
    }

    private static findControlByName(control: AbstractControl, controlName: string): AbstractControl | null {
        if (!control || !controlName) {
            return null;
        }

        if (control instanceof FormGroup) {
            const directControl = control.get(controlName);
            if (directControl) {
                return directControl;
            }

            for (const childControl of Object.values(control.controls)) {
                const matchedControl = this.findControlByName(childControl, controlName);
                if (matchedControl) {
                    return matchedControl;
                }
            }
        }

        if (control instanceof FormArray) {
            for (const childControl of control.controls) {
                const matchedControl = this.findControlByName(childControl, controlName);
                if (matchedControl) {
                    return matchedControl;
                }
            }
        }

        return null;
    }
}
