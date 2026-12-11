import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import {
  provideRouter,
  Router,
  ActivatedRoute,
  NavigationEnd
} from '@angular/router';
import { Title } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';

describe('AppComponent (modern Angular)', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let router: Router;
  let routerEvents$: Subject<any>;
  let mockActivatedRoute: any;
  let mockTitleService: any;

  beforeEach(async () => {
    routerEvents$ = new Subject();

    mockActivatedRoute = {
      snapshot: {
        firstChild: { data: { hideHeaderAndMenu: false } }
      }
    };

    mockTitleService = { setTitle: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [
        AppComponent,
        NoopAnimationsModule
      ],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: Title, useValue: mockTitleService }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);

    jest.spyOn(router, 'events', 'get').mockReturnValue(
      routerEvents$.asObservable()
    );

    jest.spyOn(router.routerState, 'root', 'get').mockReturnValue({
      firstChild: {
        firstChild: null,
        snapshot: { data: { pageTitle: 'Test Page' } }
      }
    } as any);

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    routerEvents$.complete();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update hideHeaderAndMenu and title on navigation', () => {
    routerEvents$.next(new NavigationEnd(1, '/home', '/home'));
    expect(component.hideHeaderAndMenu).toBe(false);
    expect(mockTitleService.setTitle).toHaveBeenCalledWith('Test Page');
  });

  it('should set base title when pageTitle is missing', () => {
    jest.spyOn(router.routerState, 'root', 'get').mockReturnValue({
      firstChild: {
        firstChild: null,
        snapshot: { data: {} }
      }
    } as any);
    routerEvents$.next(new NavigationEnd(1, '/no-title', '/no-title'));
    expect(mockTitleService.setTitle).toHaveBeenCalledWith(
      'Avolta Location Management Portal'
    );
  });

  it('should render header and menu when not hidden', () => {
    component.hideHeaderAndMenu = false;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-header')).not.toBeNull();
    expect(compiled.querySelector('app-menu')).not.toBeNull();
  });

  it('should hide header and menu when hideHeaderAndMenu is true', () => {
    component.hideHeaderAndMenu = true;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-header')).toBeNull();
    expect(compiled.querySelector('app-menu')).toBeNull();
  });

  it('should call updateBrowserTitle() and set correct title', () => {
    component['updateBrowserTitle']();
    expect(mockTitleService.setTitle).toHaveBeenCalledWith('Test Page');
  });
});
