import { DatePipe } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PAX_BY_DESTINATION } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxOverviewDataService } from '../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';
import { PaxByDestinationGridComponent } from './pax-by-destination-grid/pax-by-destination-grid.component';
import { PaxByDestinationComponent } from './pax-by-destination.component';

describe('PaxByDestinationComponent', () => {
	let component: PaxByDestinationComponent;
	let fixture: ComponentFixture<PaxByDestinationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [PaxByDestinationComponent, PaxByDestinationGridComponent],
			schemas: [NO_ERRORS_SCHEMA],
			providers: [DatePipe, PaxOverviewDataService, PaxOverviewParamsService],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PaxByDestinationComponent);
		component = fixture.componentInstance;
		component.paxByDestinationGrid = { refreshGrid: jest.fn() } as any;
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should initialize with default values', () => {
		expect(component.paxByDestination).toEqual(PAX_BY_DESTINATION);
		expect(component.period).toBeUndefined();
		expect(component.updateInProgress).toBeFalsy();
		expect(component.granularity).toBeUndefined();
	});

	it('should update period and toggle updateInProgress flag', done => {
		const period: IPaxPeriod = { startDate: new Date(), endDate: new Date() };
		component.updatePeriod(period);
		expect(component.updateInProgress).toBe(true);
		setTimeout(() => {
			expect(component.period).toEqual(period);
			expect(component.updateInProgress).toBe(false);
			done();
		}, 0);
	});

	it('should update granularity', () => {
		const granularity = 'daily';
		component.updateGranularity(granularity);
		expect(component.granularity).toEqual(granularity);
	});

	it('should call refreshGrid on child grid component', () => {
		component.refreshGrid();
		expect(component.paxByDestinationGrid.refreshGrid).toHaveBeenCalled();
	});
});
