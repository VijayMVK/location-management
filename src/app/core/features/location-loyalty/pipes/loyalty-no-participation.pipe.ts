import { Pipe, PipeTransform } from '@angular/core';
import { LOYALTY_PARTICIPATION } from 'app/core/features/location-loyalty/constants/loyalty-participation.constants';

@Pipe({
    name: 'loyaltyNoParticipation',
    standalone: true
})
export class LoyaltyNoParticipationPipe implements PipeTransform {
    transform(loyaltyParticipation: string | null | undefined): boolean {
        return !loyaltyParticipation || loyaltyParticipation === LOYALTY_PARTICIPATION.NO_PARTICIPATION;
    }
}
