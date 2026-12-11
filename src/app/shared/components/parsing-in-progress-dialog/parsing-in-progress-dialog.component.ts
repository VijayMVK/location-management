import { Component, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ICarouselItem } from 'app/shared/models/location-carousel.model';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { NgbCarousel, NgbSlide } from '@ng-bootstrap/ng-bootstrap';
import { TitleCasePipe } from '@angular/common';

@Component({
    selector: 'jhi-parsing-in-progress-dialog',
    templateUrl: './parsing-in-progress-dialog.component.html',
    styleUrls: ['../../../location-management.scss'],
    standalone: true,
    imports: [MatProgressSpinner, NgbCarousel, NgbSlide, TitleCasePipe]
})
export class ParsingInProgressDialogComponent implements OnInit {
    data = inject(MAT_DIALOG_DATA);

    items: ICarouselItem[];

    time: string;
    hours = 0;
    minutes = 0;
    seconds = 0;
    interval: NodeJS.Timeout;

    constructor() {
        const data = this.data;

        this.items = data.items;
    }

    ngOnInit() {
        this.resetCounter();
        this.startCounter();
    }

    private startCounter(): void {
        this.interval = setInterval(() => {
            if (this.seconds === 59) {
                this.seconds = 0;
                this.minutes++;
            } else {
                this.seconds++;
            }

            if (this.minutes === 59) {
                this.minutes = 0;
                this.hours++;
            }

            const secondsString = this.seconds < 10 ? `0${this.seconds}` : this.seconds;
            const minutesString = this.minutes < 10 ? `0${this.minutes}` : this.minutes;
            const hoursString = this.hours < 10 ? `0${this.hours}` : this.hours;

            this.time = `${hoursString}:${minutesString}:${secondsString}`;
        }, 1000);
    }

    resetCounter() {
        this.time = '00:00:00';
    }

    clearInterval() {
        clearInterval(this.interval);
    }
}
