import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ParsingInProgressDialogComponent} from './parsing-in-progress-dialog.component';
import {MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ICarouselItem } from 'app/shared/models/location-carousel.model';

describe('ParsingInProgressDialogComponent (Jest)', () => {
    let component: ParsingInProgressDialogComponent;
    let fixture: ComponentFixture<ParsingInProgressDialogComponent>;
    const mockItems: ICarouselItem[] = [{ header: 'Step 1', content: 'Parsing'}];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ParsingInProgressDialogComponent],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: { items: mockItems } },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        jest.useFakeTimers();
        fixture = TestBed.createComponent(ParsingInProgressDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize items from data', () => {
        expect(component.items).toEqual(mockItems);
    });

    it('should initialize time to 00:00:00', () => {
        component.resetCounter();
        expect(component.time).toBe('00:00:00');
    });

    it('should start and update the timer correctly', () => {
        component.resetCounter();
        (component as any).startCounter();
        jest.advanceTimersByTime(1000);
        expect(component.time).toBe('00:00:02');

        jest.advanceTimersByTime(59 * 1000);
        expect(component.time).toBe('00:02:00');

        jest.advanceTimersByTime(59 * 60 * 1000);
        expect(component.time).toBe('02:02:00');
    });
});
