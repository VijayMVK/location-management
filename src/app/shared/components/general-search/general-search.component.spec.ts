import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { GeneralSearchComponent } from './general-search.component';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { GenericDataService } from 'app/shared/services/generic-data-service';

describe('GeneralSearchComponent', () => {
	let component: GeneralSearchComponent;
	let fixture: ComponentFixture<GeneralSearchComponent>;

	const dataServiceMock = {
		setCurrentSearch: jest.fn(),
		getCurrentKpiStatusList: jest.fn().mockReturnValue(of([])),
		getCurrentSearch: jest.fn().mockReturnValue(of('mockSearch')),
	};

	const storageServiceMock = {
		setObjectName: jest.fn(),
		isObjectInSessionStorage: jest.fn().mockReturnValue(true),
		updateGlobalSearch: jest.fn().mockReturnValue('storedSearch'),
	};

	beforeEach(async () => {
		jest.clearAllMocks();

		await TestBed.configureTestingModule({
			imports: [GeneralSearchComponent, FontAwesomeModule],
			providers: [
				{ provide: GenericDataService, useValue: dataServiceMock },
				{ provide: OverviewPageSessionStorageService, useValue: storageServiceMock },
			],
		}).compileComponents();

		const library = TestBed.inject(FaIconLibrary);
		library.addIcons(faSearch, faTrashAlt);

		fixture = TestBed.createComponent(GeneralSearchComponent);
		fixture.componentRef.setInput('tableParams', 'locationsTableParams');
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create the component', () => {
		expect(component).toBeTruthy();
		expect(storageServiceMock.setObjectName).toHaveBeenLastCalledWith('locationsTableParams');
	});

	it('should emit current search', () => {
		dataServiceMock.setCurrentSearch.mockClear();
		component.currentSearch.set('test');
		component.emitCurrentSearch();
		expect(dataServiceMock.setCurrentSearch).toHaveBeenCalledWith('test');
	});

	it('should clear search', () => {
		dataServiceMock.setCurrentSearch.mockClear();
		component.clearSearch();
		expect(component.currentSearch()).toBe('');
		expect(dataServiceMock.setCurrentSearch).toHaveBeenCalledWith('');
	});

	it('should update from session storage on init', () => {
		component.ngOnInit();
		expect(storageServiceMock.updateGlobalSearch).toHaveBeenCalled();
		expect(component.currentSearch()).toBe('storedSearch');
	});

	it('should not clear search on empty KPI list when tableParams is not provided', () => {
		component.currentSearch.set('persisted-search');
		fixture.componentRef.setInput('tableParams', undefined);
		(component as any).listenToKpiSelection();
		expect(component.currentSearch()).toBe('persisted-search');
	});

	it('should debounce search input changes before emitting', () => {
		jest.useFakeTimers();
		dataServiceMock.setCurrentSearch.mockClear();

		component.handleSearchInputChange('city');
		jest.advanceTimersByTime(999);
		expect(dataServiceMock.setCurrentSearch).not.toHaveBeenCalled();

		jest.advanceTimersByTime(1);
		expect(dataServiceMock.setCurrentSearch).toHaveBeenCalledWith('city');

		jest.useRealTimers();
	});

	it('should not emit duplicate search values', () => {
		jest.useFakeTimers();
		dataServiceMock.setCurrentSearch.mockClear();

		component.handleSearchInputChange('shops');
		jest.advanceTimersByTime(1000);
		component.handleSearchInputChange('shops');
		jest.advanceTimersByTime(1000);

		expect(dataServiceMock.setCurrentSearch).toHaveBeenCalledTimes(1);
		expect(dataServiceMock.setCurrentSearch).toHaveBeenCalledWith('shops');

		jest.useRealTimers();
	});
});
