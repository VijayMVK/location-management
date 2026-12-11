import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-page-ribbon',
    template: `
    @if (ribbonEnv) {
        <div class="ribbon">
            <a href="">{{ ribbonEnv }}</a>
        </div>
    }
    `,
    styleUrls: ['page-ribbon.scss'],
    standalone: true
})
export class PageRibbonComponent implements OnInit {
    ribbonEnv!: string;

    ngOnInit(): void {
        this.ribbonEnv = environment['ribbonActiveProfile'];
    }
}
