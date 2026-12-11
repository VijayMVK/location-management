import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReferenceSiteDTO } from './reference-site.dto';
import { ReferenceSiteGridComponent } from './reference-site-grid.component';

describe('ReferenceSiteGridComponent', () => {
	let component: ReferenceSiteGridComponent;
	let fixture: ComponentFixture<ReferenceSiteGridComponent>;

	const referenceSites: ReferenceSiteDTO[] = [
		{
			id: 1,
			globalShopCode: 'GS001',
			globalShopName: 'North Shop',
			localShopCode: 'LS01',
			centralFinanceCode: 'CF01',
			sapCode: 'SAP01',
		},
		{
			id: 2,
			globalShopCode: 'GS002',
			globalShopName: 'South Shop',
			localShopCode: 'LS01',
			centralFinanceCode: 'CF02',
			sapCode: 'SAP02',
		},
	];

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ReferenceSiteGridComponent],
		})
			.overrideComponent(ReferenceSiteGridComponent, { set: { template: '' } })
			.compileComponents();

		fixture = TestBed.createComponent(ReferenceSiteGridComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('referenceSites', referenceSites);
		fixture.detectChanges();
	});

	it('restricts the code-name text filter to contains without changing other column filters', () => {
		const codeNameColumn = component.columns.find(column => column.field === '_codeName');
		expect(codeNameColumn?.filterable).toBe(true);
		expect(codeNameColumn?.filterConfig).toEqual({
			conditions: ['contains'],
			defaultCondition: 'contains',
		});
		for (const column of component.columns.filter(column => column.field !== '_codeName')) {
			expect(column.filterable).toBe(true);
			expect(column.filterConfig).toBeUndefined();
		}
	});

	it('builds unique filter options from the reference-site rows', () => {
		expect(component.filterOptions()).toEqual({
			_codeName: [
				{ key: 'GS001 - North Shop', label: 'GS001 - North Shop' },
				{ key: 'GS002 - South Shop', label: 'GS002 - South Shop' },
			],
			localShopCode: [{ key: 'LS01', label: 'LS01' }],
			centralFinanceCode: [
				{ key: 'CF01', label: 'CF01' },
				{ key: 'CF02', label: 'CF02' },
			],
			sapCode: [
				{ key: 'SAP01', label: 'SAP01' },
				{ key: 'SAP02', label: 'SAP02' },
			],
		});
	});

	it('orders every code filter list independently of the reference-site response order', () => {
		fixture.componentRef.setInput('referenceSites', [
			{ ...referenceSites[1], globalShopCode: 'Z2', localShopCode: 'L2', centralFinanceCode: 'C2', sapCode: 'S2' },
			{ ...referenceSites[0], globalShopCode: 'A1', localShopCode: 'L1', centralFinanceCode: 'C1', sapCode: 'S1' },
		]);
		fixture.detectChanges();

		expect(component.filterOptions()).toEqual({
			_codeName: [
				{ key: 'A1 - North Shop', label: 'A1 - North Shop' },
				{ key: 'Z2 - South Shop', label: 'Z2 - South Shop' },
			],
			localShopCode: [
				{ key: 'L1', label: 'L1' },
				{ key: 'L2', label: 'L2' },
			],
			centralFinanceCode: [
				{ key: 'C1', label: 'C1' },
				{ key: 'C2', label: 'C2' },
			],
			sapCode: [
				{ key: 'S1', label: 'S1' },
				{ key: 'S2', label: 'S2' },
			],
		});
	});

	it.each([undefined, null])('excludes missing codes (%s) from multiselect filter options', missingCode => {
		fixture.componentRef.setInput('referenceSites', [
			...referenceSites,
			{
				...referenceSites[0],
				id: 3,
				localShopCode: missingCode,
				centralFinanceCode: missingCode,
				sapCode: missingCode,
			},
		]);
		fixture.detectChanges();

		const filters = component.filterOptions();
		expect(filters.localShopCode).toEqual([{ key: 'LS01', label: 'LS01' }]);
		expect(filters.centralFinanceCode).toEqual([
			{ key: 'CF01', label: 'CF01' },
			{ key: 'CF02', label: 'CF02' },
		]);
		expect(filters.sapCode).toEqual([
			{ key: 'SAP01', label: 'SAP01' },
			{ key: 'SAP02', label: 'SAP02' },
		]);
		expect(filters.sapCode.filter(option => option.label.toLowerCase().includes('sap01'))).toEqual([
			{ key: 'SAP01', label: 'SAP01' },
		]);
		expect(component.rows()).toHaveLength(3);
	});

	it('selects a row and emits its reference site', () => {
		const selected = jest.fn();
		component.referenceSiteSelected.subscribe(selected);

		component.selectRow(component.rows()[1]);

		expect(component.selectedReferenceSiteKey()).toBe('GS002');
		expect(selected).toHaveBeenCalledWith(referenceSites[1]);
		expect(selected).toHaveBeenCalledTimes(1);
	});
});
