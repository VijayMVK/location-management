import { formatNumber } from '@angular/common';
import { Injectable, inject, LOCALE_ID } from '@angular/core';
@Injectable()
export class LocationSizePanelService {
    private readonly locale = inject(LOCALE_ID);


    computeDifference(totalCommercialSpace: number = 0, totalSqm: number = 0): string {
        const difference = totalCommercialSpace - totalSqm;
        const displayedDifference = formatNumber(difference, this.locale, '1.2-2');
        if (difference > 0) {
            return `(+${displayedDifference})`;
        }
        return `(${displayedDifference})`;
    }

    getDisplayClass(totalCommercialSpace: number = 0, totalSqm: number = 0): string {
        return Number(totalCommercialSpace)?.toFixed(2) === Number(totalSqm)?.toFixed(2) ? 'green' : 'red';
    }
}
