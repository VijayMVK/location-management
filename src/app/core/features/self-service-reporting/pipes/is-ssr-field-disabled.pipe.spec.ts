import { ReportConfigurationComponent } from 'app/core/features/self-service-reporting/components/reporting/report-panel/report-configuration/report-configuration.component';
import { IsSSRFieldDisabledPipe } from './is-ssr-field-disabled.pipe';
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';

describe('IsSSRFieldDisabledPipe', () => {
    let pipe: IsSSRFieldDisabledPipe;
    let mockContext: Partial<ReportConfigurationComponent>;

    beforeEach(() => {
        pipe = new IsSSRFieldDisabledPipe();
        mockContext = {
            fieldHasParent: jest.fn(),
            parentFieldIsEmpty: jest.fn(),
            isAllLocationChecked: jest.fn(),
            isFullHistoricalChecked: jest.fn()
        };
    });

    it('should return false for label input type', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'label'
        } as any;

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(false);
    });

    it('should return true if alwaysDisabled is true', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'text',
            alwaysDisabled: true
        } as any;

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(true);
    });

    it('should return true if field has parent and parent is empty', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'text'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(true);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(true);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(true);
    });

    it('should return true for multiselect when all location is checked', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'multiselect',
            options: 'locationOptions'
        } as any;

        (mockContext.isAllLocationChecked as jest.Mock).mockReturnValue(true);
        (mockContext as any).locationOptions = ['some'];

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(true);
    });

    it('should return true for multiselect when only one option is available', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'multiselect',
            options: 'locationOptions'
        } as any;

        (mockContext.isAllLocationChecked as jest.Mock).mockReturnValue(false);
        (mockContext as any).locationOptions = ['onlyOne'];

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(true);
    });

    it('should return true for date when full historical is checked', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'date'
        } as any;

        (mockContext.isFullHistoricalChecked as jest.Mock).mockReturnValue(true);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(true);
    });

    it('should return true for month when full historical is checked', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'month'
        } as any;

        (mockContext.isFullHistoricalChecked as jest.Mock).mockReturnValue(true);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(true);
    });

    it('should return false when none of the conditions match', () => {
        const field: ReportConfigurationFormField = {
            inputType: 'text'
        } as any;

        (mockContext.fieldHasParent as jest.Mock).mockReturnValue(false);
        (mockContext.parentFieldIsEmpty as jest.Mock).mockReturnValue(false);

        const result = pipe.transform(field, mockContext as ReportConfigurationComponent);
        expect(result).toBe(false);
    });
});
