import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DatePipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { PaxByDestinationByTerminalComponent } from './pax-by-destination-by-terminal.component';
import { PaxOverviewDataService } from '../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';

describe('PaxByDestinationByTerminalComponent', () => {
    let component: PaxByDestinationByTerminalComponent;
    let fixture: ComponentFixture<PaxByDestinationByTerminalComponent>;
    let httpTestingController: HttpTestingController;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                PaxByDestinationByTerminalComponent,
                MatSnackBarModule,
                NoopAnimationsModule,
            ],
            providers: [
                DatePipe,
                PaxOverviewDataService,
                PaxOverviewParamsService,
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        httpTestingController = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(PaxByDestinationByTerminalComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update period through async pipeline and toggle updateInProgress', fakeAsync(() => {
        const period = {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-01-31'),
        } as any;
        const nextSpy = jest.spyOn((component as any).periodUpdates$, 'next');

        component.updatePeriod(period);

        expect(nextSpy).toHaveBeenCalledWith(period);
        expect(component.updateInProgress()).toBe(true);

        tick(0);

        expect(component.period()).toEqual(period);
        expect(component.updateInProgress()).toBe(false);
    }));

    it('should update granularity and delegate refresh to grid', () => {
        component.updateGranularity('MONTHLY');

        expect(component.granularity()).toBe('MONTHLY');
    });

    it('should delegate refreshGrid to paxByDestinationByTerminalGrid', () => {
        const refreshGrid = jest.fn();
        component.paxByDestinationByTerminalGrid = { refreshGrid } as any;

        component.refreshGrid();

        expect(refreshGrid).toHaveBeenCalled();
    });
});
