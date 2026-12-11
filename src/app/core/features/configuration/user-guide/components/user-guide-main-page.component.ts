import { Component } from '@angular/core';
import { UploadUserGuideComponent } from './upload-user-guide/upload-user-guide.component';
import { UserGuideUploadHistoryComponent } from './user-guide-upload-history/user-guide-upload-history.component';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';

@Component({
    selector: 'jhi-user-guide-main-page',
    templateUrl: './user-guide-main-page.component.html',
    styleUrls: ['./user-guide-main-page.component.scss'],
    standalone: true,
    imports: [UploadUserGuideComponent, JhiAlertComponent, UserGuideUploadHistoryComponent]
})
export class UserGuideMainPageComponent {
}