import { Pipe, PipeTransform, inject } from '@angular/core';
import { EditPeriodValidatorService } from 'app/core/features/location-size/services/edit-period-validator.service';

@Pipe({
    name: 'isEditDisabled',
    standalone: true
})
export class IsEditDisabledPipe implements PipeTransform {
    private readonly editPeriodValidatorService = inject(EditPeriodValidatorService);


    transform(period: Date): boolean {
        return this.editPeriodValidatorService.isEditDisabled(period);
    }
}
