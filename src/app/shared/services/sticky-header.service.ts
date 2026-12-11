import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class StickyHeaderService {
    public readonly scrollThreshold = 150;

    constructor() {}

    switchBetweenStickyAndNonStickyHeader(): void {
        const stickyHeader = document.getElementById('header-0');
        const nonStickyHeader = document.getElementById('header-1');

        if (!stickyHeader || !nonStickyHeader) {
            return;
        }

        if (this.isStickyHeaderActive()) {
            stickyHeader.classList.add('sticky-header');
            nonStickyHeader.classList.remove('d-none');
        } else {
            stickyHeader.classList.remove('sticky-header');
            nonStickyHeader.classList.add('d-none');
        }
    }

    isStickyHeaderActive(): boolean {
        return window.pageYOffset > this.scrollThreshold;
    }
}
