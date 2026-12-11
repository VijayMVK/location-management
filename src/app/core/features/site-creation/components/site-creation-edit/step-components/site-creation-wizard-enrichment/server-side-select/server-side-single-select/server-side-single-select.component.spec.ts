import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { Page } from 'app/shared/models/page.model';
import { finalize, Subject } from 'rxjs';
import { IdCodeDescriptionDto } from '../../../../models';
import { ServerSideSingleSelectComponent } from './server-side-single-select.component';

describe('ServerSideSingleSelectComponent', () => {
	let fixture: ComponentFixture<ServerSideSingleSelectComponent>;
	let component: ServerSideSingleSelectComponent;
	let response: Subject<Page<IdCodeDescriptionDto>>;
	let loadPage: jest.Mock;
	const brand = { id: 1, code: 'BRAND', description: 'Brand' };
	const page: Page<IdCodeDescriptionDto> = {
		content: [brand],
		totalPages: 1,
		totalElements: 1,
		last: true,
		first: true,
		numberOfElements: 1,
		size: 20,
		number: 0,
		empty: false,
	};

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ServerSideSingleSelectComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();
		response = new Subject<Page<IdCodeDescriptionDto>>();
		loadPage = jest.fn(() => response.asObservable());
		fixture = TestBed.createComponent(ServerSideSingleSelectComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('label', 'Brand');
		fixture.componentRef.setInput('placeholder', 'Select a brand');
		fixture.componentRef.setInput('control', new FormControl<string | null>(null));
		fixture.componentRef.setInput('loadPage', loadPage);
		fixture.detectChanges();
	});

	it('merges the initial page and clears loading when it completes', () => {
		const loaded = jest.fn();
		component.optionsLoaded.subscribe(loaded);
		expect(component.loading()).toBe(true);
		expect(loadPage).toHaveBeenCalledWith(0, component.pageSize, '');

		response.next(page);
		response.complete();

		expect(component.total()).toBe(1);
		expect(component.options()).toEqual([{ key: 'BRAND', label: 'Brand' }]);
		expect(loaded).toHaveBeenLastCalledWith([brand]);
		expect(component.loading()).toBe(false);
	});

	it('concatenates brandRegion onto configured brand labels', () => {
		const configuredBrand = {
			id: 1,
			code: 'Acafe',
			description: 'Acafe',
			brandRegion: 'Global',
		};
		response.next({
			...page,
			content: [configuredBrand],
		});
		response.complete();

		expect(component.options()).toEqual([{ key: 'Acafe', label: 'Acafe - Global' }]);
	});

	it('shows a lookup error and retries the current search from page zero', () => {
		response.error(new Error('Lookup failed'));
		fixture.detectChanges();
		expect(component.error()).toContain('Unable to load options.');
		expect(component.loading()).toBe(false);

		response = new Subject<Page<IdCodeDescriptionDto>>();
		component.retry();
		fixture.detectChanges();
		expect(loadPage).toHaveBeenCalledTimes(2);
		expect(component.error()).toBeNull();
		expect(component.loading()).toBe(true);
		response.next(page);
		response.complete();
		expect(component.total()).toBe(1);
		expect(component.loading()).toBe(false);
	});

	it('cancels the old search and ignores its late results', () => {
		const cancelled = jest.fn();
		const oldResponse = new Subject<Page<IdCodeDescriptionDto>>();
		fixture.componentRef.setInput('loadPage', () => oldResponse.pipe(finalize(cancelled)));
		fixture.detectChanges();
		fixture.componentRef.setInput('loadPage', loadPage);
		component.onSearch('new');
		fixture.detectChanges();

		expect(cancelled).toHaveBeenCalledTimes(1);
		expect(loadPage).toHaveBeenLastCalledWith(0, component.pageSize, 'new');
		oldResponse.next(page);
		expect(component.options()).toEqual([]);
		response.next(page);
		response.complete();
		expect(component.total()).toBe(1);
		expect(component.loading()).toBe(false);
	});
});
