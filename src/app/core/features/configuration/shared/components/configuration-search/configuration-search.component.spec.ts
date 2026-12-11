import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { ConfigurationSearchComponent } from './configuration-search.component';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { IConfigurationDataService } from '../../services/configuration-data.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';

describe('ConfigurationSearchComponent', () => {
    let component: ConfigurationSearchComponent;
    let fixture: ComponentFixture<ConfigurationSearchComponent>;
    let mockDataService: jest.Mocked<IConfigurationDataService>;
    let mockSessionStorageService: jest.Mocked<OverviewPageSessionStorageService>;
    let searchSubject: Subject<string>;

    beforeEach(async () => {
        searchSubject = new Subject<string>();
        mockDataService = {
            getCurrentSearch: jest.fn().mockReturnValue(searchSubject.asObservable()),
            setCurrentSearch: jest.fn()
        } as any;

        mockSessionStorageService = {
            setObjectName: jest.fn(),
            isObjectInSessionStorage: jest.fn().mockReturnValue(false),
            updateGlobalSearch: jest.fn().mockReturnValue('')
        } as any;

        await TestBed.configureTestingModule({
            imports: [FormsModule, ConfigurationSearchComponent, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSearch, faTrashAlt);

        fixture = TestBed.createComponent(ConfigurationSearchComponent);
        component = fixture.componentInstance;

        const inputEl = document.createElement('input');
        component.searchInput = new ElementRef(inputEl);
    });

    it('should create', () => {
        component.dataService = mockDataService;
        fixture.detectChanges();
        expect(component).toBeTruthy();
    });

    it('should log error if dataService is not provided', () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
        component.dataService = null;
        component.ngOnInit();
        expect(consoleSpy).toHaveBeenCalledWith('ConfigurationSearchComponent: dataService is required');
        consoleSpy.mockRestore();
    });

    it('should handle search input on init', () => {
        component.dataService = mockDataService;
        const handleSearchInputSpy = jest.spyOn(component, 'handleSearchInput');
        component.ngOnInit();
        expect(handleSearchInputSpy).toHaveBeenCalled();
    });

    it('should emit current search when handleSearchInput is triggered', (done) => {
        component.dataService = mockDataService;
        component.currentSearch = 'test search';
        component.ngOnInit();

        const event = new KeyboardEvent('keyup');
        component.searchInput.nativeElement.dispatchEvent(event);

        setTimeout(() => {
            expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith('test search');
            done();
        }, 1100);
    });

    it('should listen to search changes when enableSearchChangeListener is true', () => {
        component.dataService = mockDataService;
        component.enableSearchChangeListener = true;
        component.ngOnInit();

        searchSubject.next('new search value');
        expect(component.currentSearch).toBe('new search value');
    });

    it('should not listen to search changes when enableSearchChangeListener is false', () => {
        component.dataService = mockDataService;
        component.enableSearchChangeListener = false;
        component.ngOnInit();

        searchSubject.next('new search value');
        expect(component.currentSearch).toBeUndefined();
    });

    it('should set session storage object name and check storage when both service and key are provided', () => {
        component.dataService = mockDataService;
        component.sessionStorageService = mockSessionStorageService;
        component.sessionStorageKey = 'test-key';
        component.ngOnInit();

        expect(mockSessionStorageService.setObjectName).toHaveBeenCalledWith('test-key');
        expect(mockSessionStorageService.isObjectInSessionStorage).toHaveBeenCalled();
    });

    it('should update search from session storage when storage exists', () => {
        component.dataService = mockDataService;
        component.sessionStorageService = mockSessionStorageService;
        component.sessionStorageKey = 'test-key';
        mockSessionStorageService.isObjectInSessionStorage.mockReturnValue(true);
        mockSessionStorageService.updateGlobalSearch.mockReturnValue('stored search');

        component.ngOnInit();

        expect(component.currentSearch).toBe('stored search');
    });

    it('should not update search from session storage when storage does not exist', () => {
        component.dataService = mockDataService;
        component.sessionStorageService = mockSessionStorageService;
        component.sessionStorageKey = 'test-key';
        mockSessionStorageService.isObjectInSessionStorage.mockReturnValue(false);

        component.ngOnInit();

        expect(component.currentSearch).toBeUndefined();
    });

    it('should clear search and emit null', () => {
        component.dataService = mockDataService;
        component.currentSearch = 'something';
        component.clearSearch();

        expect(component.currentSearch).toBeNull();
        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith(null);
    });

    it('should emit current search on enter key', () => {
        component.dataService = mockDataService;
        component.currentSearch = 'enter search';
        component.emitCurrentSearch();

        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith('enter search');
    });
});

