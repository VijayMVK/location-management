import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { ContextSummaryComponent } from './context-summary.component';

describe('ContextSummaryComponent', () => {
	let component: ContextSummaryComponent;
	let fixture: ComponentFixture<ContextSummaryComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ContextSummaryComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();

		fixture = TestBed.createComponent(ContextSummaryComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('renders plain labeled values with an information icon instead of tags', () => {
		fixture.componentRef.setInput('items', [
			{ label: 'Request Number', value: 'Not yet assigned' },
			{ label: 'Global Shop Code', value: 'Pending generation', info: 'Generated automatically.' },
		]);
		fixture.detectChanges();

		const element: HTMLElement = fixture.nativeElement;

		expect(element.querySelectorAll('av-tag')).toHaveLength(0);
		expect(element.querySelector('.context-summary__label')?.textContent?.trim()).toBe('Request Number');
		expect(element.querySelectorAll('.context-summary__info-icon')).toHaveLength(2);
		expect(element.querySelector('svg.context-summary__info-icon')?.getAttribute('aria-label'))
			.toBe('Generated automatically.');
		expect(element.textContent).toContain('Not yet assigned');
		expect(element.textContent).toContain('Pending generation');
	});
});