import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadableReportsComponent } from './downloadable-reports.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faFileExcel } from '@fortawesome/free-solid-svg-icons';
import { SsrRequestParamsService } from 'app/core/features/self-service-reporting/services/ssr-request-params.service';
import { DownloadableReportsDataService } from 'app/core/features/self-service-reporting/services/downloadable-reports-data.service';
import { DownloadableReportsService } from 'app/core/features/self-service-reporting/services/downloadable-reports.service';

describe('DownloadableReportsComponent', () => {
    let component: DownloadableReportsComponent;
    let fixture: ComponentFixture<DownloadableReportsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DownloadableReportsComponent, FontAwesomeModule],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                SsrRequestParamsService,
                DownloadableReportsDataService,
                DownloadableReportsService
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faFileExcel);
        fixture = TestBed.createComponent(DownloadableReportsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
