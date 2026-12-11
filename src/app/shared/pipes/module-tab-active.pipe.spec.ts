import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ModuleTabActivePipe } from './module-tab-active.pipe';

describe('ModuleTabActivePipe', () => {
    let pipe: ModuleTabActivePipe;
    let router: Router;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                ModuleTabActivePipe,
                {
                    provide: Router,
                    useValue: { url: '/companies/overview' }
                }
            ]
        }).compileComponents();

        pipe = TestBed.inject(ModuleTabActivePipe);
        router = TestBed.inject(Router);
    });

    it('should return false when path is empty', () => {
        expect(pipe.transform(null)).toBe(false);
        expect(pipe.transform()).toBe(false);
        expect(pipe.transform('')).toBe(false);
    });

    it('should return true for exact module base url', () => {
        (router as any).url = '/companies';
        expect(pipe.transform('/companies/overview')).toBe(true);
    });

    it('should return true for module child route url', () => {
        (router as any).url = '/companies/view/775';
        expect(pipe.transform('/companies/overview')).toBe(true);
    });

    it('should return false for other module url', () => {
        (router as any).url = '/locations/overview';
        expect(pipe.transform('/companies/overview')).toBe(false);
    });
});

