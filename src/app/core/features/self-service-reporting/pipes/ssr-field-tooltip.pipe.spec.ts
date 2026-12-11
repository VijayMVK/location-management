import { ReportConfigurationComponent } from 'app/core/features/self-service-reporting/components/reporting/report-panel/report-configuration/report-configuration.component';
import { SSRFieldTooltipPipe } from './ssr-field-tooltip.pipe';
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';

describe('SSRFieldTooltipPipe', () => {
    let pipe: SSRFieldTooltipPipe;
    let mockContext: Partial<ReportConfigurationComponent>;

    beforeEach(() => {
        pipe = new SSRFieldTooltipPipe();

        mockContext = {
            fieldHasParent: jest.fn(),
            parentFieldIsEmpty: jest.fn(),
            isAllLocationChecked: jest.fn(),
            isFullHistoricalChecked: jest.fn(),
            fields: []
        };
    });

    it('should return parent field tooltip when parent is required and empty', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'text',
            parentField: 'parentFieldId'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(true);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(true);
        (mockContext.fields as any) = [{ field: 'parentFieldId', label: 'Parent Label' }];

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe('First you will need to choose a Parent Label.');
    });

    it('should default to "value" if parent label is missing', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'text',
            parentField: 'missingParent'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(true);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(true);
        (mockContext.fields as any) = [];

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe('First you will need to choose a value.');
    });

    it('should return "not applicable" for multiselect with all locations checked', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'multiselect'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(false);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(false);
        (mockContext.isAllLocationChecked as jest.Mock).mockReturnValue(true);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe('This field is not applicable.');
    });

    it('should return "not applicable" for date with full historical checked', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'date'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(false);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(false);
        (mockContext.isAllLocationChecked as jest.Mock).mockReturnValue(false);
        (mockContext.isFullHistoricalChecked as jest.Mock).mockReturnValue(true);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe('This field is not applicable.');
    });

    it('should return "not applicable" for month with full historical checked', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'month'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(false);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(false);
        (mockContext.isAllLocationChecked as jest.Mock).mockReturnValue(false);
        (mockContext.isFullHistoricalChecked as jest.Mock).mockReturnValue(true);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe('This field is not applicable.');
    });

    it('should return null when no condition is matched', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'text'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(false);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(false);
        (mockContext.isAllLocationChecked as jest.Mock).mockReturnValue(false);
        (mockContext.isFullHistoricalChecked as jest.Mock).mockReturnValue(false);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBeNull();
    });
});
