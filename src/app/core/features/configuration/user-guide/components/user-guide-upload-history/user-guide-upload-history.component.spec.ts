import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { UserGuideUploadHistoryComponent } from './user-guide-upload-history.component';
import { IUserGuideUploadHistory } from 'app/core/features/configuration/user-guide/models/user-guide-upload-history.model';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { UserGuideMainPageService } from '../../services/user-guide-main-page.service';
import { UserGuideDataService } from '../../services/user-guide-data.service';
import { of, throwError } from 'rxjs';
import { LazyLoadEvent } from 'primeng/api';

describe('UserGuideUploadHistoryComponent', () => {
    let component: UserGuideUploadHistoryComponent;
    let fixture: ComponentFixture<UserGuideUploadHistoryComponent>;
    let userGuideMainPageService: UserGuideMainPageService;
    let userGuideDataService: UserGuideDataService;

    const mockUploadHistory: IUserGuideUploadHistory[] = [
        {
            id: 1,
            fileName: 'user-guide.pdf',
            lastModifiedBy: 'john doe',
            lastModifiedDate: new Date('2024-01-15')
        },
        {
            id: 2,
            fileName: 'user-guide-v2.pdf',
            lastModifiedBy: 'jane smith',
            lastModifiedDate: new Date('2024-01-20')
        }
    ];

    const mockLazyLoadEvent: LazyLoadEvent = {
        first: 0,
        rows: 10
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [UserGuideUploadHistoryComponent],
            providers: [
                UserGuideMainPageService,
                UserGuideDataService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        }).compileComponents();

        userGuideMainPageService = TestBed.inject(UserGuideMainPageService);
        userGuideDataService = TestBed.inject(UserGuideDataService);
        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of([]));
        fixture = TestBed.createComponent(UserGuideUploadHistoryComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
        expect(component.uploadHistory).toEqual([]);
        expect(component.columns.length).toBe(3);
        expect(component.columns[0].field).toBe('fileName');
        expect(component.columns[0].header).toBe('File Name');
        expect(component.columns[1].field).toBe('lastModifiedBy');
        expect(component.columns[1].header).toBe('Last Modified By');
        expect(component.columns[2].field).toBe('lastModifiedDate');
        expect(component.columns[2].header).toBe('Last Modified Date');
    });

    it('should load upload history on lazyLoad', () => {
        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(mockUploadHistory));

        component.lazyLoad(mockLazyLoadEvent);

        expect(component.uploadHistory.length).toBe(2);
        expect(component.loading$.getValue()).toBe(false);
        expect(component.uploadHistory[0].fileName).toBe('user-guide-v2.pdf');
        expect(component.uploadHistory[1].fileName).toBe('user-guide.pdf');
    });

    it('should convert date strings to Date objects', () => {
        const historyWithStringDates = [
            {
                id: 1,
                fileName: 'test.pdf',
                lastModifiedBy: 'user1',
                lastModifiedDate: '2024-01-15T10:00:00Z' as any
            },
            {
                id: 2,
                fileName: 'test2.pdf',
                lastModifiedBy: 'user2',
                lastModifiedDate: '2024-01-20T10:00:00Z' as any
            }
        ];

        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(historyWithStringDates));

        component.lazyLoad(mockLazyLoadEvent);

        expect(component.uploadHistory.length).toBe(2);
        expect(component.uploadHistory[0].lastModifiedDate instanceof Date).toBe(true);
        expect(component.uploadHistory[1].lastModifiedDate instanceof Date).toBe(true);
    });

    it('should handle empty array response', () => {
        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of([]));

        component.lazyLoad(mockLazyLoadEvent);

        expect(component.uploadHistory.length).toBe(0);
        expect(component.loading$.getValue()).toBe(false);
    });

    it('should handle single item in upload history', () => {
        const singleItem = [
            {
                id: 1,
                fileName: 'single.pdf',
                lastModifiedBy: 'user1',
                lastModifiedDate: new Date('2024-01-15')
            }
        ];

        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(singleItem));

        component.lazyLoad(mockLazyLoadEvent);

        expect(component.uploadHistory.length).toBe(1);
        expect(component.uploadHistory[0].fileName).toBe('single.pdf');
        expect(component.loading$.getValue()).toBe(false);
    });

    it('should handle error when loading upload history', () => {
        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(throwError(() => new Error('Error')));

        component.lazyLoad(mockLazyLoadEvent);

        expect(component.uploadHistory.length).toBe(0);
        expect(component.loading$.getValue()).toBe(false);
    });

    it('should sort upload history by lastModifiedDate descending', () => {
        const unsortedHistory = [
            {
                id: 1,
                fileName: 'old.pdf',
                lastModifiedBy: 'user1',
                lastModifiedDate: new Date('2024-01-20')
            },
            {
                id: 2,
                fileName: 'new.pdf',
                lastModifiedBy: 'user2',
                lastModifiedDate: new Date('2024-01-25')
            },
            {
                id: 3,
                fileName: 'middle.pdf',
                lastModifiedBy: 'user3',
                lastModifiedDate: new Date('2024-01-22')
            }
        ];

        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(unsortedHistory));

        component.lazyLoad(mockLazyLoadEvent);

        expect(component.uploadHistory[0].fileName).toBe('new.pdf');
        expect(component.uploadHistory[1].fileName).toBe('middle.pdf');
        expect(component.uploadHistory[2].fileName).toBe('old.pdf');
    });

    it('should handle already sorted data correctly', () => {
        const alreadySortedHistory = [
            {
                id: 2,
                fileName: 'newest.pdf',
                lastModifiedBy: 'user2',
                lastModifiedDate: new Date('2024-01-25')
            },
            {
                id: 1,
                fileName: 'oldest.pdf',
                lastModifiedBy: 'user1',
                lastModifiedDate: new Date('2024-01-20')
            }
        ];

        jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(alreadySortedHistory));

        component.lazyLoad(mockLazyLoadEvent);

        expect(component.uploadHistory[0].fileName).toBe('newest.pdf');
        expect(component.uploadHistory[1].fileName).toBe('oldest.pdf');
    });

    it('should call getUploadHistory service method on lazyLoad', () => {
        const getUploadHistorySpy = jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(mockUploadHistory));
        getUploadHistorySpy.mockClear();

        component.lazyLoad(mockLazyLoadEvent);

        expect(getUploadHistorySpy).toHaveBeenCalledTimes(1);
    });

    it('should refresh table data when tableRefreshSignal changes', fakeAsync(() => {
        const getUploadHistorySpy = jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(mockUploadHistory));
        getUploadHistorySpy.mockClear();

        userGuideDataService.refreshTable();
        tick();
        flush();

        expect(getUploadHistorySpy).toHaveBeenCalled();
        expect(component.uploadHistory.length).toBe(2);
    }));

    it('should load upload history when signal is updated multiple times', fakeAsync(() => {
        const getUploadHistorySpy = jest.spyOn(userGuideMainPageService, 'getUploadHistory').mockReturnValue(of(mockUploadHistory));
        getUploadHistorySpy.mockClear();

        userGuideDataService.refreshTable();
        tick();
        flush();

        userGuideDataService.refreshTable();
        tick();
        flush();

        expect(getUploadHistorySpy).toHaveBeenCalledTimes(2);
    }));
});
