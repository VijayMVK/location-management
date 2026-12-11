import { Pipe, PipeTransform } from '@angular/core';
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';
import { ReportConfigurationComponent } from 'app/core/features/self-service-reporting/components/reporting/report-panel/report-configuration/report-configuration.component';

@Pipe({
    name: 'IsSSRFieldDisabled',
    pure: false,
    standalone: true
})
export class IsSSRFieldDisabledPipe implements PipeTransform {
    transform(
        field: ReportConfigurationFormField,
        context: ReportConfigurationComponent
    ): boolean {
        if (field?.inputType === 'label') {
            return false;
        }
        if (field?.alwaysDisabled) {
            return true;
        }
        if (context?.fieldHasParent(field) && context?.parentFieldIsEmpty(field)) {
            return true;
        }
        switch (field?.inputType) {
            case 'multiselect':
                return context?.isAllLocationChecked() || context[field?.options]?.length === 1
                
                 ;
            case 'date':
            case 'month':
                return context?.isFullHistoricalChecked();
        }
        return false;
    }
}
