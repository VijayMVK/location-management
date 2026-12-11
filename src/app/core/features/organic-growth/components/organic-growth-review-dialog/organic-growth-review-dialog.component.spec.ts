import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { DatePipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { OrganicGrowthReviewDialogComponent } from './organic-growth-review-dialog.component';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { IOrganicGrowthSalesVariation } from 'app/core/features/organic-growth/models/organic-growth.model';
import { TableModule } from 'primeng/table';
import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { MatButtonModule } from '@angular/material/button';
import { faBan } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { PeriodPipe } from 'app/core/features/organic-growth/pipes/organic-growth-period.pipe';

describe('OrganicGrowthReviewDialogComponent', () => {
    let component: OrganicGrowthReviewDialogComponent;
    let fixture: ComponentFixture<OrganicGrowthReviewDialogComponent>;
    let organicGrowthOverviewService: OrganicGrowthOverviewService;
    let periodPipe: PeriodPipe;

    const mockData = { id: 123 };
    const mockSalesVariation: IOrganicGrowthSalesVariation = {
        locationId: 1,
        period: 202406,
        cmSales: 1000,
        pmSales: 950,
        pmVariation: 5,
        lySales: 800,
        lyVariation: 25,
        cmCurrency: 'USD',
        pmCurrency: 'EUR',
        lyCurrency: 'EUR'
    };

    beforeEach(async () => {
        organicGrowthOverviewService = {
            getSalesVariationDetails: jest.fn().mockReturnValue(of(mockSalesVariation)),
        } as unknown as jest.Mocked<OrganicGrowthOverviewService>;

        await TestBed.configureTestingModule({
            imports: [ OrganicGrowthReviewDialogComponent, TableModule, FontAwesomeModule, MatDialogModule, MatButtonModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                DatePipe,
                provideHttpClient(), provideHttpClientTesting(),
                PeriodPipe,
                { provide: OrganicGrowthOverviewService, useValue: organicGrowthOverviewService },
                { provide: MAT_DIALOG_DATA, useValue: mockData }
            ],
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan);
        periodPipe = TestBed.inject(PeriodPipe);
        organicGrowthOverviewService = TestBed.inject(OrganicGrowthOverviewService);
        fixture = TestBed.createComponent(OrganicGrowthReviewDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call getReviewDetails on initialization if data.id exists', () => {
        const spy = jest.spyOn(organicGrowthOverviewService, 'getSalesVariationDetails');
        component.ngOnInit();
        expect(spy).toHaveBeenCalledWith(mockData.id);
    });

    it('should populate reviewData correctly from setReviewData', () => {
        component.setReviewData(mockSalesVariation);
        expect(component.reviewData).toEqual([
            {
                month: periodPipe.transform(202406),
                sale: 1000,
                variation: 'N/A',
                currency: 'USD'
            },
            {
                month: periodPipe.transform(202405),
                sale: 950,
                variation: 5,
                currency: 'EUR'
            },
            {
                month: periodPipe.transform(202306),
                sale: 800,
                variation: 25,
                currency: 'EUR'
            },
        ]);
    });
});
