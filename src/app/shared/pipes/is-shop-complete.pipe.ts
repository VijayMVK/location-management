import { Pipe, PipeTransform } from '@angular/core';
import { SHOP_COMPLETE_STATUS } from 'app/shared/constants/location-management-general.constants';

@Pipe({
    name: 'isShopComplete',
    pure: true,
    standalone: true
})
export class IsShopCompletePipe implements PipeTransform {
    transform(completeStatus: string): boolean {
        return !!completeStatus && completeStatus === SHOP_COMPLETE_STATUS.COMPLETE;
    }
}
