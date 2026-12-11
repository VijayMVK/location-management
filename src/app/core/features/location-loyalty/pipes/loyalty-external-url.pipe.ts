import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'loyaltyExternalUrl',
    pure: true,
    standalone: true
})
export class LoyaltyExternalUrlPipe implements PipeTransform {
    transform(url: string | null | undefined): string | null {
        const trimmedUrl = url?.trim();

        if (!trimmedUrl) {
            return null;
        }

        return /^https?:\/\//i.test(trimmedUrl) ? trimmedUrl : `https://${trimmedUrl}`;
    }
}
