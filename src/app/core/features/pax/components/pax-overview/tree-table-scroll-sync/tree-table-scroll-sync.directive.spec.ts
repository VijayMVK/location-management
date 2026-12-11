import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TreeTableScrollSyncDirective } from './tree-table-scroll-sync.directive';

describe('TreeTableScrollSyncDirective', () => {
	it('should mirror user vertical scrolling between frozen and unfrozen bodies', () => {
		const table = document.createElement('div');
		const frozenBody = document.createElement('div');
		const unfrozenBody = document.createElement('div');
		frozenBody.classList.add('p-treetable-scrollable-body');
		unfrozenBody.classList.add('p-treetable-scrollable-body');
		table.append(frozenBody, unfrozenBody);

		TestBed.configureTestingModule({
			providers: [{ provide: ElementRef, useValue: new ElementRef(table) }],
		});
		const directive = TestBed.runInInjectionContext(() => new TreeTableScrollSyncDirective());
		directive.ngAfterViewInit();

		frozenBody.scrollTop = 120;
		frozenBody.dispatchEvent(new Event('scroll'));

		expect(unfrozenBody.scrollTop).toBe(120);

		directive.ngOnDestroy();
	});

	it('should ignore unrelated DOM additions when observing table changes', async () => {
		const table = document.createElement('div');
		const frozenBody = document.createElement('div');
		const unfrozenBody = document.createElement('div');
		frozenBody.classList.add('p-treetable-scrollable-body');
		unfrozenBody.classList.add('p-treetable-scrollable-body');
		table.append(frozenBody, unfrozenBody);
		const querySelectorAllSpy = jest.spyOn(table, 'querySelectorAll');

		TestBed.configureTestingModule({
			providers: [{ provide: ElementRef, useValue: new ElementRef(table) }],
		});
		const directive = TestBed.runInInjectionContext(() => new TreeTableScrollSyncDirective());
		directive.ngAfterViewInit();

		table.append(document.createElement('span'));
		await Promise.resolve();

		expect(querySelectorAllSpy).toHaveBeenCalledTimes(1);

		directive.ngOnDestroy();
	});
});