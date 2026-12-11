import { LocationManagementHistoryDialogComponent } from '../components/location-management-history-dialog/location-management-history-dialog.component';
import {LocationManagementHistoryDialogService} from './location-management-history-dialog.service';
import {LocationAddEditFormField} from 'app/shared/models/form-field.model';
import { TestBed } from '@angular/core/testing';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import * as focusUtil from 'app/shared/utils/focus.util';

describe('LocationManagementHistoryDialogService', () => {
    let service: LocationManagementHistoryDialogService;
    const formServiceMock = { hasHistory: jest.fn() };
    const permServiceMock = { getMostPermissiveRoleAvailable: jest.fn() };
    const mockDialog = { open: jest.fn() };

    beforeEach(() => {
        jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
        TestBed.configureTestingModule({
            providers: [
                LocationManagementHistoryDialogService,
                {provide: LocationFormService, useValue: formServiceMock},
                {provide: LocationManagementPermissionsService, useValue: permServiceMock}
            ]
        }).compileComponents();

        service = TestBed.inject(LocationManagementHistoryDialogService);
    });

    describe('fieldSupportsHistory', () => {
        it('returns true when hasHistory and no subFields', () => {
            const field = { subFields: null } as LocationAddEditFormField;
            formServiceMock.hasHistory.mockReturnValue(true);
            expect(service.fieldSupportsHistory(field)).toBe(true);
        });
        it('returns false if hasHistory false or subFields exist', () => {
            formServiceMock.hasHistory.mockReturnValue(false);
            expect(service.fieldSupportsHistory({ subFields: null } as any)).toBe(false);

            formServiceMock.hasHistory.mockReturnValue(true);
            expect(service.fieldSupportsHistory({ subFields: ['x'] } as any)).toBe(false);
        });
    });

    describe('hasHistoryAuthority', () => {
        it('returns false when user is CONTRIBUTOR or GUEST', () => {
            permServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_CONTRIBUTOR } as any);
            expect(service.hasHistoryAuthority()).toBe(false);
        });
        it('returns true otherwise', () => {
            permServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);
            expect(service.hasHistoryAuthority()).toBe(true);
        });
    });

    describe('mapHistoryField', () => {
        it('maps keys correctly', () => {
            expect(service.mapHistoryField({ field: 'contactNumber' } as any).field).toBe('contactPhoneNumber');
            expect(service.mapHistoryField({ field: 'globalCode' } as any).field).toBe('globalShopCode');
            expect(service.mapHistoryField({ field: 'isWarehouseForDamagedGoods' } as any).field).toBe('warehouseForDamagedGoods');
        });
        it('returns same object for unknown field', () => {
            const obj = { field: 'somethingElse' } as any;
            expect(service.mapHistoryField(obj)).toBe(obj);
        });
    });

    it('openHistoryPopUp calls dialog.open with mapped data', () => {
        const inputField = { field: 'contactNumber' } as any;
        service.openHistoryPopUp(inputField, mockDialog as any, 11, '400px', 'sqm');
        expect(focusUtil.blurActiveElement).toHaveBeenCalled();
        expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementHistoryDialogComponent, {
            data: {
                selectedField: expect.objectContaining({ field: 'contactPhoneNumber' }),
                locationId: 11,
                unitOfMeasure: 'sqm'
            },
            width: '400px',
            autoFocus: false,
            restoreFocus: false
        });
    });

    it('historyClass returns proper CSS', () => {
        formServiceMock.hasHistory.mockReturnValue(true);
        expect(service.historyClass({ subFields: null, field: 'a' } as any)).toBe('history-tooltip');
        formServiceMock.hasHistory.mockReturnValue(false);
        expect(service.historyClass({ subFields: null } as any)).toBe('invisible');
    });
});
