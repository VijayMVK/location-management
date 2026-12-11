import { Injectable } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { Observable, Subject } from 'rxjs';
import { ShareLayoutDialogComponent } from '../location-layout-overview/location-layout-overview-table/share-layout-dialog/share-layout-dialog.component';

@Injectable()
export class LocationLayoutEditViewDataService {
    private readonly currentSearch: Subject<string> = new Subject();
    private readonly hasFiles: Subject<boolean> = new Subject();
    private readonly fileDetails: Subject<ILayoutFile> = new Subject();
    private readonly versionsTreeRefresh: Subject<void> = new Subject();
    private readonly filesRefresh: Subject<void> = new Subject();
    private readonly selectedFiles: Subject<ILayoutFile[]> = new Subject();
    private readonly layouts: Subject<ILayoutVersion[]> = new Subject();
    dialogRef: MatDialogRef<ShareLayoutDialogComponent>;

    constructor() {}

    isLayoutArchived(layoutDetails: ILayoutVersion): boolean {
        return !!layoutDetails && !!layoutDetails.endDate;
    }

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }

    getHasFiles(): Observable<boolean> {
        return this.hasFiles.asObservable();
    }

    setHasFiles(hasFiles: boolean): void {
        this.hasFiles.next(hasFiles);
    }

    getFileDetails(): Observable<ILayoutFile> {
        return this.fileDetails.asObservable();
    }

    setFileDetails(file: ILayoutFile): void {
        this.fileDetails.next(file);
    }

    getVersionsTreeRefresh(): Observable<void> {
        return this.versionsTreeRefresh.asObservable();
    }

    setVersionsTreeRefresh(): void {
        return this.versionsTreeRefresh.next();
    }

    getFilesRefresh(): Observable<void> {
        return this.filesRefresh.asObservable();
    }

    setFilesRefresh(): void {
        this.filesRefresh.next();
    }

    getSelectedFiles(): Observable<ILayoutFile[]> {
        return this.selectedFiles.asObservable();
    }

    setSelectedFiles(selectedFiles: ILayoutFile[]): void {
        this.selectedFiles.next(selectedFiles);
    }

    getLayouts(): Observable<ILayoutVersion[]> {
        return this.layouts.asObservable();
    }

    setLayouts(layouts: ILayoutVersion[]): void {
        this.layouts.next(layouts);
    }
}
