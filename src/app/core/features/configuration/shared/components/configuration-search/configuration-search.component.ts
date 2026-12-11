import { Component, DestroyRef, ElementRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { IConfigurationDataService } from '../../services/configuration-data.service';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-configuration-search',
    templateUrl: './configuration-search.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [FormsModule, MatButton, MatTooltip, FaIconComponent]
})
export class ConfigurationSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    @Input() dataService: IConfigurationDataService;
    @Input() sessionStorageService?: OverviewPageSessionStorageService;
    @Input() sessionStorageKey?: string;
    @Input() enableSearchChangeListener: boolean = false;

    private readonly destroyRef = inject(DestroyRef);

    currentSearch: string;

    ngOnInit() {
        if (!this.dataService) {
            console.error('ConfigurationSearchComponent: dataService is required');
            return;
        }

        this.handleSearchInput();

        if (this.enableSearchChangeListener) {
            this.listenToSearchChangesSubscription();
        }

        if (this.sessionStorageService && this.sessionStorageKey) {
            this.sessionStorageService.setObjectName(this.sessionStorageKey);
            this.checkSessionStorage();
        }
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(
                debounceTime(1000),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.dataService.setCurrentSearch(this.currentSearch);
    }

    listenToSearchChangesSubscription(): void {
        this.dataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
            });
    }

    checkSessionStorage(): void {
        if (!this.sessionStorageService?.isObjectInSessionStorage()) {
            return;
        }
        this.updateGlobalSearchFromSessionStorage();
    }

    private updateGlobalSearchFromSessionStorage(): void {
        if (this.sessionStorageService) {
            this.currentSearch = this.sessionStorageService.updateGlobalSearch();
        }
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }
}

