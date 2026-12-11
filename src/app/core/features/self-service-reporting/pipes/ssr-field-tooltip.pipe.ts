import { Pipe, PipeTransform } from '@angular/core';
import { ReportConfigurationComponent } from 'app/core/features/self-service-reporting/components/reporting/report-panel/report-configuration/report-configuration.component';
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'ssrFieldTooltip',
    pure: false,
    standalone: true
})
export class SSRFieldTooltipPipe implements PipeTransform {
    transform(field: ReportConfigurationFormField, context: ReportConfigurationComponent): string | null {
        if (context?.fieldHasParent(field) && context?.parentFieldIsEmpty(field)) {
            const parentFieldName = field.parentField;
            const parentField = context?.fields?.find(f => f.field === parentFieldName);
            return `First you will need to choose a ${parentField?.label || 'value'}.`;
        }
        const isMultiselectBlocked =
            context?.isAllLocationChecked() && field?.inputType === 'multiselect';
        const isDateOrMonthBlocked =
            context?.isFullHistoricalChecked() &&
            (field?.inputType === 'date' || field?.inputType === 'month');

        if (isMultiselectBlocked || isDateOrMonthBlocked) {
            return 'This field is not applicable.';
        }
        return null;
    }
}
