import { Directive, computed, effect, input, output, signal, untracked } from '@angular/core';
import { IInfiniteScrollEvent } from '@avolta-ag/ng-library/components/dropdown';
import { MultiSelect, SingleSelect } from '@avolta-ag/ng-library/components/form-field';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { Page } from 'app/shared/models/page.model';
import {
	catchError,
	defer,
	EMPTY,
	filter,
	finalize,
	mergeMap,
	Observable,
	startWith,
	Subject,
	tap,
} from 'rxjs';
import { formatConfiguredBrandDisplayLabel } from 'app/shared/utils/brand-region-display.util';
import { IdCodeDescriptionDto } from '../../../models';

type PageLoader = (
	page: number,
	size: number,
	query: string,
) => Observable<Page<IdCodeDescriptionDto>>;

/** Shares cancellable server-side search, pagination, and selected DTO retention between selects. */
@Directive()
export abstract class ServerSideSelectBase {
	readonly label = input.required<string>();
	readonly placeholder = input.required<string>();
	readonly showCode = input(false);
	readonly loadPage = input.required<PageLoader>();
	readonly optionsLoaded = output<IdCodeDescriptionDto[]>();

	readonly pageSize = ITEMS_PER_PAGE;
	readonly total = signal(0);
	readonly error = signal<string | null>(null);
	readonly options = signal<(IDropdownOption | null)[]>([]);
	private readonly pendingRequests = signal(0);
	readonly loading = computed(() => this.pendingRequests() > 0);

	private readonly search = signal({ query: '' });
	private readonly pageRequests = new Subject<number>();
	private loadedOptions: IdCodeDescriptionDto[] = [];
	private selectedOptions: IdCodeDescriptionDto[] = [];
	private initialized = false;

	/** Returns the current form selection as codes. */
	protected abstract selectedCodes(): string[];
	/** Returns saved DTOs used to restore labels and payloads before fetching pages. */
	protected abstract savedOptions(): IdCodeDescriptionDto[];
	/** Returns the rendered library select when available. */
	protected abstract selectComponent(): SingleSelect | MultiSelect | undefined;

	constructor() {
		effect(
			onCleanup => {
				const search = this.search();
				const loadPage = this.loadPage();
				const savedOptions = this.savedOptions();
				const requestedPages = new Set<number>();
				const subscription = untracked(() => {
					if (!this.initialized) {
						this.initialized = true;
						this.selectedOptions = savedOptions;
						this.options.set(this.toOptions(savedOptions));
						this.emitOptions();
					}
					return this.pageRequests
						.pipe(
							startWith(0),
							filter(page => {
								if (this.search() !== search || requestedPages.has(page)) {
									return false;
								}
								requestedPages.add(page);
								return true;
							}),
							mergeMap(page => this.requestPage(page, search, loadPage), 2),
						)
						.subscribe();
				});
				onCleanup(() => subscription.unsubscribe());
			},
			{ allowSignalWrites: true },
		);
	}

	private requestPage(
		page: number,
		search: { query: string },
		loadPage: PageLoader,
	): Observable<Page<IdCodeDescriptionDto>> {
		return defer(() => {
			this.pendingRequests.update(count => count + 1);
			return loadPage(page, this.pageSize, search.query).pipe(
				tap(result => {
					if (this.search() === search) {
						this.mergePage(page, result);
					}
				}),
				catchError(() => {
					if (this.search() === search) {
						this.error.set('Unable to load options. Retry to reload the results.');
					}
					return EMPTY;
				}),
				finalize(() => this.pendingRequests.update(count => count - 1)),
			);
		});
	}

	/** Requests a viewport page belonging to the active search. */
	onScroll(event: IInfiniteScrollEvent): void {
		if (event.searchTerm === this.search().query) {
			this.pageRequests.next(event.page);
		}
	}

	/** Restarts pagination after the select's debounced search changes. */
	onSearch(query: string): void {
		if (query !== this.search().query) {
			this.resetSearch(query);
		}
	}

	/** Cancels outstanding requests and retries the current search from page zero. */
	retry(): void {
		this.resetSearch(this.search().query);
	}

	private resetSearch(query: string): void {
		const codes = new Set(this.selectedCodes());
		this.selectedOptions = this.availableOptions().filter(option => codes.has(option.code));
		this.loadedOptions = [];
		this.options.set([]);
		this.total.set(0);
		this.error.set(null);
		this.search.set({ query });
		this.emitOptions();
	}

	private mergePage(page: number, result: Page<IdCodeDescriptionDto>): void {
		this.total.set(result.totalElements);
		this.loadedOptions.push(...result.content);
		const options = this.toOptions(result.content);
		const select = this.selectComponent();
		if (select?.dropdownRef()?.virtualScrollRef()) {
			this.options.update(items => select.mergePageData(items, page, options, result.totalElements));
		} else {
			// The overlay's virtual scroll exists only while the dropdown is open.
			this.options.update(items => {
				const merged = Array.from(
					{ length: result.totalElements },
					(_, index) => items[index] ?? null,
				);
				merged.splice(page * this.pageSize, options.length, ...options);
				return merged;
			});
		}
		this.emitOptions();
	}

	private emitOptions(): void {
		this.optionsLoaded.emit(this.availableOptions());
	}

	private toOptions(dtos: IdCodeDescriptionDto[]): IDropdownOption[] {
		return dtos.map(dto => {
			const fallbackLabel = this.showCode()
				? `${dto.code} - ${dto.description}`
				: dto.description;
			return {
				key: dto.code,
				label: formatConfiguredBrandDisplayLabel(dto, fallbackLabel),
			};
		});
	}

	private availableOptions(): IdCodeDescriptionDto[] {
		return [
			...new Map(
				[...this.selectedOptions, ...this.loadedOptions].map(option => [option.code, option]),
			).values(),
		];
	}
}
