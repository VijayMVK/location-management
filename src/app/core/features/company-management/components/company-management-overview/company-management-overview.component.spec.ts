import { CompanyManagementOverviewComponent } from './company-management-overview.component';
import { TestBed } from '@angular/core/testing';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';

describe('CompanyManagementOverviewComponent', () => {
    let component: CompanyManagementOverviewComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [CompanyManagementOverviewComponent]
        }).compileComponents();

        component = TestBed.inject(CompanyManagementOverviewComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should expose company table params for shared search', () => {
        expect(component.COMPANY_TABLE_PARAMS).toBe(LOCATION_SESSION_STORAGE.COMPANY_TABLE_PARAMS);
    });
});
