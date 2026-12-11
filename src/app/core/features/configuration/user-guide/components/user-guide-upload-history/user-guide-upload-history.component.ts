import { Component, DestroyRef, effect, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TableModule } from 'primeng/table';
import { LazyLoadEvent } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';
import { UserGuideMainPageService } from '../../services/user-guide-main-page.service';
import { UserGuideDataService } from '../../services/user-guide-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IUserGuideUploadHistory } from 'app/core/features/configuration/user-guide/models/user-guide-upload-history.model';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { USER_GUIDE_UPLOAD_HISTORY_COLUMNS } from 'app/core/features/configuration/user-guide/constants/user-guide-upload-history-columns.constants';

@Component({
    selector: 'jhi-user-guide-upload-history',
    templateUrl: './user-guide-upload-history.component.html',
    styleUrls: ['./user-guide-upload-history.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        MatTooltipModule,
        TableModule,
        DatePipe
    ]
})
export class UserGuideUploadHistoryComponent {
    private readonly userGuideMainPageService: UserGuideMainPageService = inject(UserGuideMainPageService);
    private readonly userGuideDataService: UserGuideDataService = inject(UserGuideDataService);
    private readonly destroyRef: DestroyRef = inject(DestroyRef);

    private isInitialLoad = true;
    uploadHistory: IUserGuideUploadHistory[] = [];
    loading$ = new BehaviorSubject<boolean>(false);

    columns: IGridColumn[] = USER_GUIDE_UPLOAD_HISTORY_COLUMNS;

    constructor() {
        effect(() => {
            this.userGuideDataService.tableRefreshSignal();
            if (this.isInitialLoad) {
                this.isInitialLoad = false;
                return;
            }
            this.loadUploadHistory();
        });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.loadUploadHistory();
    }

    private loadUploadHistory(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.userGuideMainPageService.getUploadHistory()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (data: IUserGuideUploadHistory[]) => {
                    this.uploadHistory = data.map(item => ({
                        ...item,
                        lastModifiedDate: new Date(item.lastModifiedDate)
                    })).sort((a, b) => {
                        const dateA = a.lastModifiedDate.getTime();
                        const dateB = b.lastModifiedDate.getTime();
                        return dateB - dateA;
                    });
                    this.loading$.next(false);
                },
                error: () => {
                    this.loading$.next(false);
                }
            });
    }
}
