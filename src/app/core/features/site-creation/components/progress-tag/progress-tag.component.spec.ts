import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { ProgressTagComponent } from './progress-tag.component';
import { ProgressStatus } from './progress-tag.model';

describe('ProgressTagComponent', () => {
	let component: ProgressTagComponent;
	let fixture: ComponentFixture<ProgressTagComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ProgressTagComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();

		fixture = TestBed.createComponent<ProgressTagComponent>(ProgressTagComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('data', {
			label: 'Not Started',
			severity: ProgressStatus.NOT_STARTED,
		});
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});