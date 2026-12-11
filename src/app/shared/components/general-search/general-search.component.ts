import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, model, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { merge, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
    selector: 'app-general-search',
    templateUrl: './general-search.component.html',
    styleUrl: './general-search.component.scss',
    standalone: true,
    imports: [FormsModule, MatButton, MatTooltip, FaIconComponent],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class GeneralSearchComponent implements OnInit {
    tableParams = input<string>();

    private readonly genericDataService = inject(GenericDataService);
    private readonly overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);

    private readonly destroyRef = inject(DestroyRef);
    private readonly searchInputChange$ = new Subject<string>();
    private readonly searchSubmit$ = new Subject<string>();

    currentSearch = model<string>();

    constructor() {
        effect(() => {
            const currentTableParams = this.tableParams();
            if (!currentTableParams) {
                return;
            }
            this.overviewPageSessionStorageService.setObjectName(currentTableParams);
        });
    }

    ngOnInit() {
        this.listenToSearchRequests();
        this.listenToKpiSelection();
        this.listenToSearchChanges();
        this.checkSessionStorage();
    }

    handleSearchInputChange(search: string): void {
        this.currentSearch.set(search);
        this.searchInputChange$.next(search ?? '');
    }

    emitCurrentSearch(): void {
        this.searchSubmit$.next(this.currentSearch() ?? '');
    }

    clearSearch(): void {
        this.currentSearch.set('');
        this.emitCurrentSearch();
    }

    private listenToSearchRequests(): void {
        merge(
            this.searchInputChange$.pipe(debounceTime(1000)),
            this.searchSubmit$
        )
            .pipe(
                distinctUntilChanged(),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(search => {
                this.genericDataService.setCurrentSearch(search);
            });
    }

    private listenToKpiSelection(): void {
        this.genericDataService
            .getCurrentKpiStatusList()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: string[]) => {
                if (!this.tableParams() && !resp?.length) {
                    return;
                }
                this.currentSearch.set('');
            });
    }

    private listenToSearchChanges(): void {
        this.genericDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch.set(resp);
            });
    }

    private checkSessionStorage(): void {
        if (!this.tableParams()) {
            return;
        }
        if (!this.overviewPageSessionStorageService.isObjectInSessionStorage()) {
            return;
        }
        this.updateGlobalSearchFromSessionStorage();
    }

    private updateGlobalSearchFromSessionStorage(): void {
        this.currentSearch.set(this.overviewPageSessionStorageService.updateGlobalSearch());
    }
}
