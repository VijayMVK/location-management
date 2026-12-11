import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserGuideMainPageComponent } from './user-guide-main-page.component';
import { UserGuideMainPageService } from '../services/user-guide-main-page.service';
import { UserGuideDataService } from '../services/user-guide-data.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('UserGuideMainPageComponent', () => {
    let component: UserGuideMainPageComponent;
    let fixture: ComponentFixture<UserGuideMainPageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [UserGuideMainPageComponent],
            providers: [UserGuideMainPageService, UserGuideDataService, provideHttpClient(), provideHttpClientTesting()]
        }).compileComponents();

        fixture = TestBed.createComponent(UserGuideMainPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});

