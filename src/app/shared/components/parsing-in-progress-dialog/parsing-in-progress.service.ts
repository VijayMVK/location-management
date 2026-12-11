import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ParsingInProgressDialogComponent } from './parsing-in-progress-dialog.component';
import { PARSING_IN_PROGRESS_DIALOG_WIDTH, PARSING_IN_PROGRESS_DIALOG_HEIGHT } from 'app/shared/constants/location-carousel.constants';
import { ICarouselItem } from 'app/shared/models/location-carousel.model';
import { blurActiveElement } from 'app/shared/utils/focus.util';

@Injectable({
    providedIn: 'root'
})
export class ParsingInProgressService {
    private readonly dialog = inject(MatDialog);

    private parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    openParsingInProgressDialog(items: ICarouselItem[]): void {
        const mainContent = document.querySelector<HTMLElement>('body > *:not(mat-dialog-container)');
        mainContent?.setAttribute('inert', 'true');

        blurActiveElement();
        this.parsingInProgressDialogRef = this.dialog.open(ParsingInProgressDialogComponent, {
            width: PARSING_IN_PROGRESS_DIALOG_WIDTH,
            height: PARSING_IN_PROGRESS_DIALOG_HEIGHT,
            data: { items },
            panelClass: 'update-dialog-panel',
            autoFocus: false,
            restoreFocus: false,
            disableClose: true
        });

        this.parsingInProgressDialogRef.afterClosed().subscribe(() => {
            mainContent?.removeAttribute('inert');
        });
    }

    closeParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef.close();
    }
}
