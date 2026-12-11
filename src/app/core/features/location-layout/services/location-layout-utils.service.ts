import { Injectable, inject } from '@angular/core';
import { AlertService } from 'app/core/services/alert.service';
import { HttpLocationCustomError, LAYOUT_ERROR_CODES } from 'app/core/features/location-layout/models/http-location-custom-error.model';
import * as fileSaver from 'file-saver';

@Injectable()
export class LocationLayoutUtilsService {
    private readonly alertService = inject(AlertService);


    downloadPackageDefaultErrorMessage = 'Unable to download package! Please try again later.';

    downloadPackage(resp: any): void {
        const blob = new Blob([resp.body], { type: 'application/zip' });
        const filename = resp.headers.get('filename');
        const downloadFile = fileSaver.saveAs(blob, filename);
        window.open(downloadFile, '_self');
    }

    onErrorDownloadPackage(errorMessage: HttpLocationCustomError): void {
        this.alertService.error(
            errorMessage && !!this.isCustomMessage(errorMessage) ? errorMessage.message : this.downloadPackageDefaultErrorMessage
        );
    }

    private isCustomMessage(errorMessage: HttpLocationCustomError) {
        return errorMessage.code <= LAYOUT_ERROR_CODES.UPPER_BOUND && errorMessage.code >= LAYOUT_ERROR_CODES.LOWER_BOUND;
    }
}
