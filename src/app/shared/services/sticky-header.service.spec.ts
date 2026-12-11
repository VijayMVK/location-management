import {StickyHeaderService} from './sticky-header.service';
import { TestBed } from '@angular/core/testing';

describe('StickyHeaderService', () => {
    let service: StickyHeaderService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [StickyHeaderService]
        }).compileComponents();

        service = TestBed.inject(StickyHeaderService);
        document.body.innerHTML = `
            <div id="header-0" class=""></div>
            <div id="header-1" class="d-none"></div>
        `;
    });

    afterEach(() => {
        document.body.innerHTML = '';
        jest.clearAllMocks();
    });

    describe('isStickyHeaderActive', () => {
        it('should return true if pageYOffset is greater than scrollThreshold', () => {
            Object.defineProperty(globalThis, 'pageYOffset', { value: 200, configurable: true });
            expect(service.isStickyHeaderActive()).toBe(true);
        });

        it('should return false if pageYOffset is less than or equal to scrollThreshold', () => {
            Object.defineProperty(globalThis, 'pageYOffset', { value: 100, configurable: true });
            expect(service.isStickyHeaderActive()).toBe(false);
        });
    });

    describe('switchBetweenStickyAndNonStickyHeader', () => {
        it('should do nothing if headers are not found', () => {
            document.body.innerHTML = '';
            const result = service.switchBetweenStickyAndNonStickyHeader();
            expect(result).toBeUndefined();
        });

        it('should add sticky-header and remove d-none when sticky is active', () => {
            Object.defineProperty(globalThis, 'pageYOffset', { value: 200, configurable: true });

            service.switchBetweenStickyAndNonStickyHeader();

            const sticky = document.getElementById('header-0');
            const nonSticky = document.getElementById('header-1');

            expect(sticky.classList.contains('sticky-header')).toBe(true);
            expect(nonSticky.classList.contains('d-none')).toBe(false);
        });

        it('should remove sticky-header and add d-none when sticky is not active', () => {
            Object.defineProperty(globalThis, 'pageYOffset', { value: 50, configurable: true });

            const sticky = document.getElementById('header-0');
            sticky.classList.add('sticky-header');

            const nonSticky = document.getElementById('header-1');
            nonSticky.classList.remove('d-none');

            service.switchBetweenStickyAndNonStickyHeader();

            expect(sticky.classList.contains('sticky-header')).toBe(false);
            expect(nonSticky.classList.contains('d-none')).toBe(true);
        });
    });
});
