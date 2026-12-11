import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PaxByTerminalComponent } from './pax-by-terminal.component';
import { PaxByTerminalGridComponent } from './pax-by-terminal-grid/pax-by-terminal-grid.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { PAX_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { DatePipe } from '@angular/common';
import { PaxOverviewDataService } from '../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';

describe('PaxByTerminalComponent', () => {
    let component: PaxByTerminalComponent;
    let fixture: ComponentFixture<PaxByTerminalComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PaxByTerminalComponent, PaxByTerminalGridComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [DatePipe, PaxOverviewDataService, PaxOverviewParamsService]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxByTerminalComponent);
        component = fixture.componentInstance;
        component.paxByTerminalGrid = { refreshGrid: jest.fn() } as any;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
        expect(component.paxByTerminal).toEqual(PAX_BY_TERMINAL);
        expect(component.period).toBeUndefined();
        expect(component.updateInProgress).toBeFalsy();
        expect(component.granularity).toBeUndefined();
    });

    it('should update period and set updateInProgress to true and then false', fakeAsync(() => {
        const period: IPaxPeriod = { startDate: new Date(), endDate: new Date() };
        component.updatePeriod(period);
        expect(component.updateInProgress).toBeTruthy();
        tick();
        expect(component.period).toEqual(period);
        expect(component.updateInProgress).toBeFalsy();
    }));

    it('should update granularity', () => {
        const granularity = 'daily';
        component.updateGranularity(granularity);
        expect(component.granularity).toEqual(granularity);
    });
    it('should update period and toggle updateInProgress flag', (done) => {
        const mockPeriod: IPaxPeriod = { startDate: new Date('2023-01-01'), endDate: new Date('2023-01-31') };
        component.updatePeriod(mockPeriod);
        expect(component.updateInProgress).toBe(true);

        setTimeout(() => {
            expect(component.period).toBe(mockPeriod);
            expect(component.updateInProgress).toBe(false);
            done();
        }, 0);
    });

    it('should call refreshGrid on paxByTerminalGrid', () => {
        component.refreshGrid();
        expect(component.paxByTerminalGrid.refreshGrid).toHaveBeenCalled();
    });
});
