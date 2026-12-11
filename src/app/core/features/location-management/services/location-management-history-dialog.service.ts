import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationManagementHistoryDialogComponent } from '../components/location-management-history-dialog/location-management-history-dialog.component';

@Injectable()
export class LocationManagementHistoryDialogService {
    private readonly locationFormService = inject(LocationFormService);
    private readonly locationPermissionsService = inject(LocationManagementPermissionsService);

    fieldSupportsHistory(field: LocationAddEditFormField): boolean {
        return this.locationFormService.hasHistory(field) && !field.subFields;
    }

    hasHistoryAuthority(): boolean {
        const role = this.locationPermissionsService.getMostPermissiveRoleAvailable()?.value;
        return LocationManagementHistoryDialogService.hasHistoryAuthorities(role);
    }

    static hasHistoryAuthorities(role: string): boolean {
        return role !== USER_ROLE_TYPES.LOCATION_CONTRIBUTOR && role !== USER_ROLE_TYPES.LOCATION_GUEST;
    }

    openHistoryPopUp(
        historyField: LocationAddEditFormField,
        dialog: MatDialog,
        locationId: number,
        dialogWidth: string,
        unitOfMeasure: string
    ): void {
        const selectedField = this.mapHistoryField(historyField);
        blurActiveElement();
        dialog.open(LocationManagementHistoryDialogComponent, {
            data: {
                selectedField,
                locationId,
                unitOfMeasure
            },
            width: dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    historyClass(field: LocationAddEditFormField): string {
        return this.fieldSupportsHistory(field) ? 'history-tooltip' : 'invisible';
    }

    mapHistoryField(historyField: LocationAddEditFormField): LocationAddEditFormField {
        switch (historyField.field) {
            case 'contactNumber':
                return {
                    ...historyField,
                    field: 'contactPhoneNumber'
                };
            case 'globalCode':
                return {
                    ...historyField,
                    field: 'globalShopCode'
                };
            case 'isWarehouseForDamagedGoods':
                return {
                    ...historyField,
                    field: 'warehouseForDamagedGoods'
                };
        }
        return historyField;
    }
}
