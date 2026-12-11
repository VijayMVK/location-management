import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanySelectionGridComponent } from './company-selection-grid.component';
import { CompaniesResponseDTO } from './models';

describe('CompanySelectionGridComponent selected filter labels', () => {
	let fixture: ComponentFixture<CompanySelectionGridComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [CompanySelectionGridComponent],
		})
			.overrideComponent(CompanySelectionGridComponent, { set: { template: '' } })
			.compileComponents();
		fixture = TestBed.createComponent(CompanySelectionGridComponent);
	});

	it.each([
		{ field: 'countryName', facet: 'countries' },
		{ field: 'subregionName', facet: 'subregions' },
	] as const)(
		'retains a selected $field label across facet changes and removes it when cleared',
		({ field, facet }) => {
			const component = fixture.componentInstance;
			const page: CompaniesResponseDTO = {
				content: [],
				filters: { countries: [], subregions: [], [facet]: [{ id: 11, code: 'C11', name: 'Selected option' }] },
				totalPages: 0,
				totalElements: 0,
				first: true,
				last: true,
				numberOfElements: 0,
				size: 10,
				number: 0,
				empty: true,
			};
			fixture.componentRef.setInput('companiesPage', page);
			fixture.detectChanges();

			component.onLazyLoad({
				pageIndex: 0,
				pageSize: 10,
				sorting: null,
				filters: [
					{
						field,
						value: null,
						values: [11],
						filterType: 'string',
						condition: 'not_equals',
						operator: 'or',
					},
				],
				groupBy: [],
			});
			fixture.componentRef.setInput('companiesPage', {
				...page,
				filters: { countries: [], subregions: [] },
			});
			fixture.detectChanges();

			expect(component.filterOptions()[field]).toEqual([{ key: 11, label: 'C11 - Selected option' }]);

			fixture.componentRef.setInput('companiesPage', {
				...page,
				filters: { ...page.filters, [facet]: [{ id: 11, code: 'C11', name: 'Updated label' }] },
			});
			fixture.detectChanges();
			expect(component.filterOptions()[field]).toEqual([{ key: 11, label: 'C11 - Updated label' }]);

			fixture.componentRef.setInput('companiesPage', {
				...page,
				filters: { countries: [], subregions: [] },
			});
			fixture.detectChanges();
			component.onLazyLoad({
				pageIndex: 0,
				pageSize: 10,
				sorting: null,
				filters: [],
				groupBy: [],
			});

			expect(component.filterOptions()[field]).toEqual([]);
		},
	);
});
