import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import {
	SiteCreationReviewApproveFormComponent,
	SiteCreationReviewApproveFormValue,
} from './site-creation-review-approve-form.component';

describe('SiteCreationReviewApproveFormComponent', () => {
	let fixture: ComponentFixture<SiteCreationReviewApproveFormComponent>;
	let component: SiteCreationReviewApproveFormComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationReviewApproveFormComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		})
			.overrideComponent(SiteCreationReviewApproveFormComponent, {
				set: { template: '', imports: [] },
			})
			.compileComponents();

		fixture = TestBed.createComponent(SiteCreationReviewApproveFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	afterEach(() => TestBed.resetTestingModule());

	function setInitial(values: Partial<SiteCreationReviewApproveFormValue> | null): void {
		fixture.componentRef.setInput('initialValues', values);
		fixture.detectChanges();
	}

	it('binds the host class and starts invalid', () => {
		expect(component.hostClass).toBe('site-creation-review-approve-form');
		expect(component.formValid()).toBe(false);
		expect(component.wsrl3FieldsVisible()).toBe(false);
	});

	it('treats whitespace-only operationsGrouping as invalid', () => {
		component.form.controls.operationsGrouping.setValue('   ');
		expect(component.form.controls.operationsGrouping.invalid).toBe(true);
		expect(component.formValid()).toBe(false);

		component.form.controls.operationsGrouping.setValue('Ops');
		expect(component.form.controls.operationsGrouping.valid).toBe(true);
		expect(component.formValid()).toBe(true);
	});

	describe('initialValues effect', () => {
		it('parses a;b;c into wsrl3 parts', () => {
			setInitial({ operationsGrouping: ' Ops ', wsrl1: ' w1 ', wsrl2: ' w2 ', wsrl3: 'a;b;c' });

			const raw = component.form.getRawValue();
			expect(raw.operationsGrouping).toBe('Ops');
			expect(raw.wsrl1).toBe('w1');
			expect(raw.wsrl2).toBe('w2');
			expect(raw.hasWsrl3).toBe(true);
			expect(raw.wsrl3Part1).toBe('a');
			expect(raw.wsrl3Part2).toBe('b');
			expect(raw.wsrl3Part3).toBe('c');
			expect(raw.wsrl3).toBe('a;b;c');
			expect(component.wsrl3FieldsVisible()).toBe(true);
		});

		it('fills missing parts with empty strings', () => {
			setInitial({ wsrl3: 'a' });

			const raw = component.form.getRawValue();
			expect(raw.hasWsrl3).toBe(true);
			expect(raw.wsrl3Part1).toBe('a');
			expect(raw.wsrl3Part2).toBe('');
			expect(raw.wsrl3Part3).toBe('');
		});

		it('treats ;; as no wsrl3', () => {
			setInitial({ wsrl3: ';;' });

			expect(component.form.controls.hasWsrl3.value).toBe(false);
			expect(component.wsrl3FieldsVisible()).toBe(false);
			expect(component.form.getRawValue().wsrl3).toBe(';;');
		});

		it('treats empty, whitespace, null and missing values as no wsrl3', () => {
			setInitial({ wsrl3: '' });
			expect(component.form.controls.hasWsrl3.value).toBe(false);

			setInitial({ wsrl3: '   ' });
			expect(component.form.controls.hasWsrl3.value).toBe(false);

			setInitial(null);
			expect(component.form.controls.hasWsrl3.value).toBe(false);
			expect(component.form.getRawValue().operationsGrouping).toBe('');
			expect(component.form.getRawValue().wsrl1).toBe('');
		});

		it('requires part 1 when wsrl3 is populated', () => {
			setInitial({ operationsGrouping: 'Ops', wsrl3: ';b;c' });

			expect(component.form.controls.wsrl3Part1.invalid).toBe(true);
			expect(component.formValid()).toBe(false);
		});
	});

	describe('hasWsrl3 toggle', () => {
		beforeEach(() => {
			component.form.controls.operationsGrouping.setValue('Ops');
		});

		it('requires part 1 when enabled and updates the joined wsrl3', () => {
			component.form.controls.hasWsrl3.setValue(true);

			expect(component.wsrl3FieldsVisible()).toBe(true);
			expect(component.form.controls.wsrl3Part1.hasError('required')).toBe(true);
			expect(component.formValid()).toBe(false);

			component.form.controls.wsrl3Part1.setValue('x');
			component.form.controls.wsrl3Part2.setValue('y');
			component.form.controls.wsrl3Part3.setValue('z');

			expect(component.form.controls.wsrl3Part1.valid).toBe(true);
			expect(component.form.getRawValue().wsrl3).toBe('x;y;z');
			expect(component.formValid()).toBe(true);
		});

		it('rejects whitespace-only part 1 when enabled', () => {
			component.form.controls.hasWsrl3.setValue(true);
			component.form.controls.wsrl3Part1.setValue('  ');

			expect(component.form.controls.wsrl3Part1.hasError('pattern')).toBe(true);
		});

		it('clears parts and relaxes validators when disabled', () => {
			component.form.controls.hasWsrl3.setValue(true);
			component.form.controls.wsrl3Part1.setValue('x');
			component.form.controls.wsrl3Part2.setValue('y');
			component.form.controls.wsrl3Part3.setValue('z');

			component.form.controls.hasWsrl3.setValue(false);

			const raw = component.form.getRawValue();
			expect(component.wsrl3FieldsVisible()).toBe(false);
			expect(raw.wsrl3Part1).toBe('');
			expect(raw.wsrl3Part2).toBe('');
			expect(raw.wsrl3Part3).toBe('');
			expect(raw.wsrl3).toBe(';;');
			expect(component.form.controls.wsrl3Part1.hasError('required')).toBe(false);
		});
	});

	describe('approve', () => {
		it('emits trimmed values with joined wsrl3 when enabled', () => {
			const approved = jest.fn();
			component.approved.subscribe(approved);
			setInitial({ operationsGrouping: 'Ops', wsrl3: 'a;b;c' });
			component.form.patchValue({
				operationsGrouping: '  Ops  ',
				wsrl1: ' w1 ',
				wsrl2: ' w2 ',
				wsrl3Part1: ' p1 ',
				wsrl3Part2: ' p2 ',
				wsrl3Part3: ' p3 ',
			});

			component.approve();

			expect(approved).toHaveBeenCalledWith({
				operationsGrouping: 'Ops',
				wsrl1: 'w1',
				wsrl2: 'w2',
				wsrl3: 'p1;p2;p3',
			});
		});

		it('emits ;; when wsrl3 is disabled', () => {
			const approved = jest.fn();
			component.approved.subscribe(approved);
			component.form.controls.operationsGrouping.setValue('Ops');

			component.approve();

			expect(approved).toHaveBeenCalledWith({
				operationsGrouping: 'Ops',
				wsrl1: '',
				wsrl2: '',
				wsrl3: ';;',
			});
		});

		it('marks all as touched and does not emit when invalid', () => {
			const approved = jest.fn();
			component.approved.subscribe(approved);

			component.approve();

			expect(approved).not.toHaveBeenCalled();
			expect(component.form.controls.operationsGrouping.touched).toBe(true);
		});

		it('marks all as touched and does not emit while submit is in flight', () => {
			const approved = jest.fn();
			component.approved.subscribe(approved);
			component.form.controls.operationsGrouping.setValue('Ops');
			fixture.componentRef.setInput('submitInFlight', true);
			fixture.detectChanges();

			component.approve();

			expect(approved).not.toHaveBeenCalled();
			expect(component.form.controls.operationsGrouping.touched).toBe(true);
		});
	});

	it('emits cancelled on cancel', () => {
		const cancelled = jest.fn();
		component.cancelled.subscribe(cancelled);

		component.cancel();

		expect(cancelled).toHaveBeenCalledTimes(1);
	});
});
