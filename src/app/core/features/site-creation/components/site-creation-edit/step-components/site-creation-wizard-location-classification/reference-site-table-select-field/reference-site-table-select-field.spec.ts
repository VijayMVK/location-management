import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ReferenceSiteDTO } from '../reference-site-grid';
import { LocationClassificationService } from '../site-creation-wizard-location-classification-data.service';
import { ReferenceSiteTableSelectField } from './reference-site-table-select-field';

describe('ReferenceSiteTableSelectField', () => {
	let component: ReferenceSiteTableSelectField;
	let fixture: ComponentFixture<ReferenceSiteTableSelectField>;
	let locationClassificationService: {
		getReferenceSites: jest.Mock;
	};

	const referenceSites: ReferenceSiteDTO[] = [
		{
			id: 1,
			globalShopCode: 'GS001',
			globalShopName: 'North Shop',
			localShopCode: 'LS01',
			centralFinanceCode: 'CF01',
			sapCode: 'SAP01',
		},
	];

	beforeEach(async () => {
		locationClassificationService = {
			getReferenceSites: jest.fn().mockReturnValue(of(referenceSites)),
		};

		await TestBed.configureTestingModule({
			imports: [ReferenceSiteTableSelectField],
			providers: [
				{ provide: LocationClassificationService, useValue: locationClassificationService },
			],
		})
			.overrideComponent(ReferenceSiteTableSelectField, { set: { template: '' } })
			.compileComponents();

		fixture = TestBed.createComponent(ReferenceSiteTableSelectField);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('companyId', 'company-123');
		fixture.detectChanges();
	});

	it('loads reference sites for the company and enters candidate selection', () => {
		component.selectValue();

		expect(component.selectionState()).toBe('candidate');
		expect(locationClassificationService.getReferenceSites).toHaveBeenCalledWith('company-123');
		expect(component.referenceSites()).toEqual(referenceSites);
	});

	it('confirms the candidate reference site and emits it', () => {
		const selected = jest.fn();
		component.referenceSiteSelected.subscribe(selected);
		component.candidateValue.set(referenceSites[0]);

		component.onConfirm();

		expect(component.confirmedValue()).toEqual(referenceSites[0]);
		expect(component.selectionState()).toBe('confirmed');
		expect(selected).toHaveBeenCalledWith(referenceSites[0]);
		expect(selected).toHaveBeenCalledTimes(1);
	});
});