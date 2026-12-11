import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { BranchDataService } from 'app/core/features/configuration/branch/services/branch-data.service';
import { BranchLockService } from 'app/core/features/configuration/branch/services/branch-lock.service';
import { BranchService } from 'app/core/features/configuration/branch/services/branch.service';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { BranchConfigurationComponent } from './branch-configuration.component';

describe('BranchConfigurationComponent', () => {
	let component: BranchConfigurationComponent;
	let fixture: ComponentFixture<BranchConfigurationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [BranchConfigurationComponent, MatDialogModule, NoopAnimationsModule],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				provideRouter([]),
				BranchLockService,
				BranchDataService,
				BranchService,
				{ provide: GenericDataService, useExisting: BranchDataService },
			],
		}).compileComponents();

		const iconLibrary = TestBed.inject(FaIconLibrary);
		iconLibrary.addIconPacks(fas);

		fixture = TestBed.createComponent(BranchConfigurationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should expose branch table params storage key', () => {
		expect(component.LOCATION_SESSION_STORAGE).toBe(LOCATION_SESSION_STORAGE);
		expect(component.LOCATION_SESSION_STORAGE.BRANCH_TABLE_PARAMS).toBe(
			LOCATION_SESSION_STORAGE.BRANCH_TABLE_PARAMS,
		);
	});

	it('should pass branch table params to general search', () => {
		const generalSearch = fixture.debugElement.query(By.directive(GeneralSearchComponent));

		expect(generalSearch).toBeTruthy();
		expect(generalSearch.componentInstance.tableParams()).toBe(
			LOCATION_SESSION_STORAGE.BRANCH_TABLE_PARAMS,
		);
	});
});
