import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { AlertService } from 'app/core/services/alert.service';
import { FEATURE_FLAG_MASTER_SWITCH } from 'app/shared/constants/feature-flags/feature-flags.constants';
import { FeatureFlag } from 'app/shared/models/feature-flags';
import { CheckboxModule } from 'primeng/checkbox';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectChangeEvent, MultiSelectModule } from 'primeng/multiselect';
import { Table, TableModule } from 'primeng/table';
import { catchError, EMPTY, switchMap, throwError } from 'rxjs';
import { FeatureFlagsService } from '../../../../shared/services';
import { FeatureFlagUpdate } from './models/feature-flag-update';
import { SaveFeatureFlagDialogComponent } from './save-feature-flag-dialog';

@Component({
	selector: 'jhi-feature-flags',
	templateUrl: './feature-flags.component.html',
	styleUrls: ['./feature-flags.component.scss'],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		NgClass,
		FormsModule,
		MatCheckbox,
		MatDialogModule,
		MatTooltipModule,
		JhiAlertComponent,
		TableModule,
		CheckboxModule,
		IconFieldModule,
		InputTextModule,
		InputIconModule,
		MultiSelectModule,
	],
})
export class FeatureFlagsComponent implements OnInit {
	loading = signal(true);
	featureFlags = signal<FeatureFlag[]>([]);
	lastModifiedByOptions = signal<{ name: string }[]>([]);

	private readonly featureFlagsService = inject(FeatureFlagsService);
	private readonly matDialog = inject(MatDialog);
	private readonly alertService = inject(AlertService);
	private readonly destroyRef = inject(DestroyRef);

	ngOnInit(): void {
		this.loadData();
	}

	filter(tableRef: Table, $event: InputEvent) {
		tableRef.filterGlobal(($event.target as HTMLInputElement).value, 'contains');
	}

	filterMultiselect($event: MultiSelectChangeEvent, filterCallback: (selectedValues: string[]) => void) {
		const selectedValues = ($event.value ?? [])
			.map(value => (typeof value === 'string' ? value : value?.name))
			.filter((value): value is string => !!value);

		filterCallback(selectedValues);
	}

	onEnabledChange(featureFlag: FeatureFlag, enabled: boolean): void {
		const key = featureFlag.name;
		const originalFlag = { ...featureFlag };
		this.patchFeatureFlags(key, { enabled });

		this.matDialog
			.open(SaveFeatureFlagDialogComponent, {
				width: '500px',
				data: { name: key, enabled },
			})
			.afterClosed()
			.pipe(
				switchMap(updateOpts => this.tryUpdateFeatureFlag(updateOpts, originalFlag)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: () => {
					this.loadData();
					this.featureFlagsService
						.refreshFeatureFlags()
						.pipe(takeUntilDestroyed(this.destroyRef))
						.subscribe({
							error: () =>
								this.alertService.error('Feature flags could not be refreshed.', null, null),
						});
				},
				error: () => {
					this.patchFeatureFlags(key, originalFlag);
					this.loading.set(false);
				},
			});
	}

	private loadData(): void {
		this.featureFlags.set([]);

		this.featureFlagsService
			.getFeatureFlagsList()
			.pipe(
				catchError(error => {
					this.alertService.error('Feature flags could not be loaded.', null, null);
					return throwError(() => error);
				}),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: flags => this.onDataLoaded(flags),
				error: () => this.loading.set(false),
			});
	}

	private onDataLoaded(flags: FeatureFlag[]) {
		const uniqueLastModifiedBy = Array.from(
			new Set(flags.map(flag => flag.lastModifiedBy).filter(lastModifiedBy => !!lastModifiedBy)),
		).map(lastModifiedBy => ({ name: lastModifiedBy }));

		const masterSwitch = flags.find(flag => flag.name === FEATURE_FLAG_MASTER_SWITCH);
		if (masterSwitch) {
			if (!masterSwitch.enabled) {
				flags.forEach(it => {
					it._disabled = true;
				});
			} else {
				masterSwitch._disabled = true;
			}
		}

		this.lastModifiedByOptions.set(uniqueLastModifiedBy);
		this.featureFlags.set(flags);
		this.loading.set(false);
	}

	private tryUpdateFeatureFlag(updateOpts: FeatureFlagUpdate, originalFlag: FeatureFlag) {
		const key = originalFlag.name;
		if (!updateOpts) {
			this.patchFeatureFlags(key, originalFlag);
			return EMPTY;
		}

		const featureFlag = this.featureFlags().find(it => it.name === key);

		if (!featureFlag) {
			return EMPTY;
		}

		this.loading.set(true);

		const updatedFlag = { ...featureFlag, reason: updateOpts.reason ?? '', enabled: updateOpts.enabled };
		return this.featureFlagsService.updateFeatureFlag(FeatureFlag.toDTO(updatedFlag)).pipe(
			catchError(error => {
				this.alertService.error('Feature flag could not be updated.', null, null);
				return throwError(() => error);
			}),
			takeUntilDestroyed(this.destroyRef),
		);
	}

	private patchFeatureFlags(name: string, patch: Partial<FeatureFlag>): void {
		this.featureFlags.set(
			this.featureFlags().map(currentFlag =>
				currentFlag.name === name ? { ...currentFlag, ...patch } : currentFlag,
			),
		);
	}
}
