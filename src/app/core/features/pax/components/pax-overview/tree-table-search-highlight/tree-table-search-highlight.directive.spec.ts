import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
	TreeTableSearchHighlightDirective,
	HighlightScrollState,
} from './tree-table-search-highlight.directive';

@Component({
	template: `
		<div class="p-treetable">
			<div class="p-treetable-frozen-view">
				<div class="p-treetable-scrollable-body" id="frozen-body">
					<table>
						<tbody>
							<tr>
								<td #cell>
									<span
										[highlightValue]="value"
										[highlightTerm]="searchTerm"
										[highlightScrollState]="scrollState"
										[highlightScrollTarget]="cell"
										treeTableSearchHighlight
									></span>
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
			<div class="p-treetable-unfrozen-view">
				<div class="p-treetable-scrollable-body" id="unfrozen-body"></div>
			</div>
		</div>
	`,
	standalone: true,
	imports: [TreeTableSearchHighlightDirective],
})
class TestHostComponent {
	value: unknown = 'XXAbcYY';
	searchTerm = '';
	scrollState: HighlightScrollState = {
		shouldScroll: false,
		shouldScrollToFirstRow: false,
	};
}

describe('TreeTableSearchHighlightDirective', () => {
	let fixture: ComponentFixture<TestHostComponent>;
	let component: TestHostComponent;
	let originalCss: unknown;
	let originalHighlight: unknown;

	beforeEach(async () => {
		originalCss = (globalThis as { CSS?: unknown }).CSS;
		originalHighlight = (globalThis as { Highlight?: unknown }).Highlight;

		(globalThis as unknown as { CSS?: unknown }).CSS = {
			highlights: new Map<string, unknown>(),
		};
		(globalThis as { Highlight?: new (...ranges: Range[]) => unknown }).Highlight = class {
			constructor(...ranges: Range[]) {
				void ranges;
			}
		};

		await TestBed.configureTestingModule({
			imports: [TestHostComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(TestHostComponent);
		component = fixture.componentInstance;
	});

	afterEach(() => {
		(globalThis as { CSS?: unknown }).CSS = originalCss;
		(globalThis as { Highlight?: unknown }).Highlight = originalHighlight;
	});

	it('should register matching ranges without mutating inner html', () => {
		component.searchTerm = 'abc';

		fixture.detectChanges();

		const span: HTMLElement = fixture.debugElement.query(By.css('span')).nativeElement;
		const highlights = (globalThis as unknown as { CSS?: { highlights?: Map<string, unknown> } })
			.CSS?.highlights;

		expect(span.textContent).toBe('XXAbcYY');
		expect(span.innerHTML).toBe('XXAbcYY');
		expect(highlights?.has('tree-table-search-highlight')).toBe(true);
	});

	it('should clear highlight registration when search is removed', () => {
		component.searchTerm = 'abc';
		fixture.detectChanges();

		component.searchTerm = '';
		fixture.detectChanges();

		const highlights = (globalThis as unknown as { CSS?: { highlights?: Map<string, unknown> } })
			.CSS?.highlights;
		expect(highlights?.has('tree-table-search-highlight')).toBe(false);
	});

	it('should stringify plain objects as JSON text', () => {
		component.value = { terminal: 'T1', flights: 12 };

		fixture.detectChanges();

		const span: HTMLElement = fixture.debugElement.query(By.css('span')).nativeElement;
		expect(span.textContent).toBe('{"terminal":"T1","flights":12}');
	});

	it('should stringify circular objects without throwing', () => {
		const circular: { self?: unknown; code: string } = { code: 'ABC' };
		circular.self = circular;
		component.value = circular;

		fixture.detectChanges();

		const span: HTMLElement = fixture.debugElement.query(By.css('span')).nativeElement;
		expect(span.textContent).toBe('');
	});

	it('should scroll to first match and reset shouldScroll', () => {
		component.searchTerm = 'abc';
		component.scrollState.shouldScroll = true;
		const cell = fixture.debugElement.query(By.css('td')).nativeElement as HTMLElement;
		const frozenBody = fixture.debugElement.query(By.css('#frozen-body')).nativeElement as HTMLElement;
		const unfrozenBody = fixture.debugElement.query(By.css('#unfrozen-body')).nativeElement as HTMLElement;
		const frozenScrollSpy = jest.fn();
		const unfrozenScrollSpy = jest.fn();
		const scrollIntoViewSpy = jest.fn();

		Object.defineProperty(cell, 'scrollIntoView', {
			value: scrollIntoViewSpy,
			configurable: true,
		});
		Object.defineProperty(frozenBody, 'scrollTo', {
			value: frozenScrollSpy,
			configurable: true,
		});
		Object.defineProperty(unfrozenBody, 'scrollTo', {
			value: unfrozenScrollSpy,
			configurable: true,
		});
		Object.defineProperty(frozenBody, 'scrollTop', {
			value: 20,
			configurable: true,
		});
		jest.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			top: 100,
			right: 0,
			bottom: 0,
			left: 0,
			toJSON: () => ({}),
		});
		jest.spyOn(frozenBody, 'getBoundingClientRect').mockReturnValue({
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			top: 40,
			right: 0,
			bottom: 0,
			left: 0,
			toJSON: () => ({}),
		});

		fixture.detectChanges();

		expect(frozenScrollSpy).toHaveBeenCalledWith({ top: 80, behavior: 'smooth' });
		expect(unfrozenScrollSpy).toHaveBeenCalledWith({ top: 80, behavior: 'smooth' });
		expect(scrollIntoViewSpy).not.toHaveBeenCalled();
		expect(component.scrollState.shouldScroll).toBe(false);
	});

	it('should scroll to first row when search is empty and reset shouldScrollToFirstRow', () => {
		component.searchTerm = '';
		component.scrollState.shouldScrollToFirstRow = true;
		const cell = fixture.debugElement.query(By.css('td')).nativeElement as HTMLElement;
		const frozenBody = fixture.debugElement.query(By.css('#frozen-body')).nativeElement as HTMLElement;
		const unfrozenBody = fixture.debugElement.query(By.css('#unfrozen-body')).nativeElement as HTMLElement;
		const frozenScrollSpy = jest.fn();
		const unfrozenScrollSpy = jest.fn();
		const scrollIntoViewSpy = jest.fn();

		Object.defineProperty(cell, 'scrollIntoView', {
			value: scrollIntoViewSpy,
			configurable: true,
		});
		Object.defineProperty(frozenBody, 'scrollTo', {
			value: frozenScrollSpy,
			configurable: true,
		});
		Object.defineProperty(unfrozenBody, 'scrollTo', {
			value: unfrozenScrollSpy,
			configurable: true,
		});

		fixture.detectChanges();

		expect(frozenScrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
		expect(unfrozenScrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
		expect(scrollIntoViewSpy).not.toHaveBeenCalled();
		expect(component.scrollState.shouldScrollToFirstRow).toBe(false);
	});
});