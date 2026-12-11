import { Pipe, PipeTransform, inject } from '@angular/core';
import { EditPeriodValidatorService } from 'app/core/features/location-size/services/edit-period-validator.service';

@Pipe({
    name: 'getEditTooltip',
    standalone: true
})
export class GetEditTooltipPipe implements PipeTransform {
    private readonly editPeriodValidatorService = inject(EditPeriodValidatorService);


    transform(period: Date): string {
        return this.editPeriodValidatorService.getEditTooltip(period);
    }
}
