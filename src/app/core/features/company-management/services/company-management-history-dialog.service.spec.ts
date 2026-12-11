import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { CompanyManagementHistoryDialogService } from './company-management-history-dialog.service';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import {CompanyManagementHistoryDialogComponent} from '../components/company-management-history-dialog/company-management-history-dialog.component';

describe('CompanyManagementHistoryDialogService', () => {
    let service: CompanyManagementHistoryDialogService;
    let mockCompanyFormService: jest.Mocked<CompanyFormService>;
    let mockDialog: jest.Mocked<MatDialog>;

    beforeEach(() => {
        mockCompanyFormService = {
            isEditableInFinalStatus: jest.fn()
        } as unknown as jest.Mocked<CompanyFormService>;
        TestBed.configureTestingModule({
            providers: [
                CompanyManagementHistoryDialogService,
                { provide: CompanyFormService, useValue: mockCompanyFormService }
            ]
        });
        service = TestBed.inject(CompanyManagementHistoryDialogService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('fieldSupportsHistory', () => {
        it('should return true when field is editable in final status', () => {
            const field = { field: 'name' } as CompanyAddEditFormField;
            mockCompanyFormService.isEditableInFinalStatus.mockReturnValue(true);
            const result = service.fieldSupportsHistory(field);

            expect(result).toBe(true);
            expect(mockCompanyFormService.isEditableInFinalStatus).toHaveBeenCalledWith(field);
        });

        it('should return false when field is not editable in final status', () => {
            const field = { field: 'description' } as CompanyAddEditFormField;
            mockCompanyFormService.isEditableInFinalStatus.mockReturnValue(false);
            const result = service.fieldSupportsHistory(field);

            expect(result).toBe(false);
        });

    });

    describe('openHistoryPopUp', () => {
        beforeEach(() => {
            mockDialog = {
                open: jest.fn()
            } as unknown as jest.Mocked<MatDialog>;

        });

        it('should open the history dialog with correct parameters', () => {
            const field = { field: 'address' } as CompanyAddEditFormField;
            const companyId = 42;
            const dialogWidth = '600px';
            service.openHistoryPopUp(field, mockDialog, companyId, dialogWidth);

            expect(mockDialog.open).toHaveBeenCalledWith(CompanyManagementHistoryDialogComponent, {
                data: {
                    selectedField: field,
                    companyId: companyId
                },
                width: dialogWidth
            });
        });
    });
});
