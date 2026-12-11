import { Directive, ElementRef, Input, OnChanges, OnDestroy, inject } from '@angular/core';

/** Tracks pending scroll actions for tree table search highlighting. */
export interface HighlightScrollState {
	shouldScroll: boolean;
	shouldScrollToFirstRow: boolean;
}

type HighlightApi = {
	registry: {
		set(name: string, value: unknown): void;
		delete(name: string): void;
	};
	ctor: new (...ranges: Range[]) => unknown;
};

const HIGHLIGHT_NAME = 'tree-table-search-highlight';
const HIGHLIGHT_RANGES = new Map<number, Range[]>();
let nextInstanceId = 0;

/** Renders plain text, highlights search matches, and scrolls PrimeNG tree tables to matches. */
@Directive({
	selector: '[treeTableSearchHighlight]',
	standalone: true,
})
export class TreeTableSearchHighlightDirective implements OnChanges, OnDestroy {
	@Input() highlightValue: unknown;
	@Input() highlightTerm = '';
	@Input() highlightScrollState?: HighlightScrollState;
	@Input() highlightScrollTarget?: HTMLElement;

	private readonly instanceId = nextInstanceId++;
	private readonly host = inject(ElementRef<HTMLElement>);

	ngOnChanges(): void {
		const value = this.stringifyValue(this.highlightValue);
		const target = this.getScrollTarget();

		this.host.nativeElement.textContent = value;
		this.scrollIfNeeded(value, target);
		this.updateHighlight(value);
	}

	ngOnDestroy(): void {
		HIGHLIGHT_RANGES.delete(this.instanceId);
		this.refreshSharedHighlight();
	}

	private scrollIfNeeded(value: string, target: HTMLElement): void {
		const state = this.highlightScrollState;
		if (!state) {
			return;
		}

		if (state.shouldScrollToFirstRow) {
			state.shouldScrollToFirstRow = false;
			this.scrollToTop(target);
			return;
		}

		if (!state.shouldScroll || !value || !this.highlightTerm) {
			return;
		}

		if (!value.toLowerCase().includes(this.highlightTerm.toLowerCase())) {
			return;
		}

		state.shouldScroll = false;
		this.scrollToMatch(target);
	}

	private scrollToTop(target: HTMLElement): void {
		const treeTable = target.closest('.p-treetable');
		if (!treeTable) {
			target.scrollIntoView({ behavior: 'smooth' });
			return;
		}

		for (const body of Array.from(
			treeTable.querySelectorAll<HTMLElement>('.p-treetable-scrollable-body'),
		)) {
			body.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}

	private scrollToMatch(target: HTMLElement): void {
		const treeTable = target.closest('.p-treetable');
		const sourceBody = target.closest('.p-treetable-scrollable-body') as HTMLElement | null;
		if (!treeTable || !sourceBody) {
			target.scrollIntoView({ behavior: 'smooth' });
			return;
		}

		const offsetTop =
			sourceBody.scrollTop +
			(target.getBoundingClientRect().top - sourceBody.getBoundingClientRect().top);

		for (const body of Array.from(
			treeTable.querySelectorAll<HTMLElement>('.p-treetable-scrollable-body'),
		)) {
			body.scrollTo({ top: offsetTop, behavior: 'smooth' });
		}
	}

	private updateHighlight(value: string): void {
		HIGHLIGHT_RANGES.delete(this.instanceId);
		if (!value || !this.highlightTerm) {
			this.refreshSharedHighlight();
			return;
		}

		const api = this.getHighlightApi();
		if (!api) {
			return;
		}

		const textNode = this.host.nativeElement.firstChild;
		if (!(textNode instanceof Text)) {
			return;
		}

		const ranges = this.getMatchRanges(textNode, value, this.highlightTerm);
		if (ranges.length) {
			HIGHLIGHT_RANGES.set(this.instanceId, ranges);
		}
		this.refreshSharedHighlight();
	}

	private refreshSharedHighlight(): void {
		const api = this.getHighlightApi();
		if (!api) {
			return;
		}

		const allRanges = [...HIGHLIGHT_RANGES.values()].flat();
		if (!allRanges.length) {
			api.registry.delete(HIGHLIGHT_NAME);
			return;
		}

		api.registry.set(HIGHLIGHT_NAME, new api.ctor(...allRanges));
	}

	private getHighlightApi(): HighlightApi | undefined {
		const runtime = globalThis as unknown as {
			CSS?: {
				highlights?: {
					set(name: string, value: unknown): void;
					delete(name: string): void;
				};
			};
			Highlight?: new (...ranges: Range[]) => unknown;
		};

		if (!runtime.CSS?.highlights || !runtime.Highlight) {
			return undefined;
		}

		return {
			registry: runtime.CSS.highlights,
			ctor: runtime.Highlight,
		};
	}

	private getMatchRanges(textNode: Text, value: string, term: string): Range[] {
		const ranges: Range[] = [];
		const normalizedValue = value.toLowerCase();
		const normalizedTerm = term.toLowerCase();
		const termLength = term.length;
		let fromIndex = 0;

		while (fromIndex < value.length) {
			const matchStart = normalizedValue.indexOf(normalizedTerm, fromIndex);
			if (matchStart === -1) {
				break;
			}

			const range = new Range();
			range.setStart(textNode, matchStart);
			range.setEnd(textNode, matchStart + termLength);
			ranges.push(range);
			fromIndex = matchStart + termLength;
		}

		return ranges;
	}

	private getScrollTarget(): HTMLElement {
		return this.highlightScrollTarget ?? this.host.nativeElement;
	}

	private stringifyValue(value: unknown): string {
		if (typeof value === 'string') {
			return value;
		}

		if (value === null || value === undefined) {
			return '';
		}

		if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
			return value.toString();
		}

		if (value instanceof Date) {
			return value.toISOString();
		}

		if (typeof value === 'object') {
			try {
				return JSON.stringify(value) ?? '';
			} catch {
				return '';
			}
		}

		return '';
	}
}