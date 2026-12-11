import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	HostBinding,
	inject,
	OnInit,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { Loader } from '@avolta-ag/ng-library/components/loader';
import { PageHeader } from '@avolta-ag/ng-library/components/page-header';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { Toast } from '@avolta-ag/ng-library/overlays/toast';
import { finalize, map, Observable, switchMap } from 'rxjs';
import {
	FIELD_DIALOG_WIDTH,
	LOCKED_HINT,
	NOT_FOUND_ERROR,
	RULE_DIALOG_WIDTH,
	STEP_DIALOG_WIDTH,
} from '../../constants/site-creation-admin.constants';
import {
	DependencyFormDialogData,
	FieldDefinitionAdmin,
	FieldDependencyAdmin,
	FieldFormDialogData,
	HandlerInfo,
	StepDefinitionDetail,
	StepFormDialogData,
} from '../../models/site-creation-admin.model';
import { ProcessDefinitionEditorService } from '../../services/process-definition-editor.service';
import { SiteCreationAdminApiService } from '../../services/site-creation-admin-api.service';
import { SiteCreationAdminDialogService } from '../../services/site-creation-admin-dialog.service';
import { apiErrorMessage, apiErrorStatus } from '../../utils/server-error.utils';
import { isProtectedStep } from '../../utils/site-creation-admin.utils';
import { DependencyFormDialogComponent } from './dependency-form-dialog/dependency-form-dialog.component';
import { FieldFormDialogComponent } from './field-form-dialog/field-form-dialog.component';
import { ProcessStepCardComponent } from './process-step-card/process-step-card.component';
import { StepFormDialogComponent } from './step-form-dialog/step-form-dialog.component';

@Component({
	selector: 'app-process-definition-editor',
	standalone: true,
	imports: [PageHeader, Icon, Button, Alert, Loader, Tooltip, ProcessStepCardComponent],
	providers: [ProcessDefinitionEditorService],
	templateUrl: './process-definition-editor.component.html',
	styleUrls: ['../site-creation-admin-common.scss', './process-definition-editor.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class ProcessDefinitionEditorComponent implements OnInit {
	@HostBinding('class') readonly hostClass = 'process-definition-editor';

	private readonly editor = inject(ProcessDefinitionEditorService);
	private readonly api = inject(SiteCreationAdminApiService);
	private readonly dialogs = inject(SiteCreationAdminDialogService);
	private readonly toast = inject(Toast);
	private readonly router = inject(Router);
	private readonly route = inject(ActivatedRoute);
	private readonly destroyRef = inject(DestroyRef);

	readonly detail = this.editor.detail;
	readonly loading = this.editor.loading;
	readonly isLocked = this.editor.isLocked;
	readonly lockedHint = LOCKED_HINT;

	readonly busy = signal(false);
	readonly loadError = signal<string | null>(null);
	private readonly definitionId = signal<number | null>(null);

	readonly steps = computed(() => [...(this.detail()?.steps ?? [])].sort((a, b) => a.sequenceNo - b.sequenceNo));

	readonly pageTitle = computed(() => this.detail()?.name ?? 'Process Definition');

	readonly pageDescription = computed(() => {
		const detail = this.detail();
		if (!detail) {
			return '';
		}
		const stepCount = detail.steps.length;
		return `Version ${detail.version} · ${stepCount} ${stepCount === 1 ? 'step' : 'steps'}`;
	});

	readonly lockMessage = computed(() => {
		const count = this.detail()?.instanceCount ?? 0;
		return (
			`${count} ${count === 1 ? 'request has' : 'requests have'} already started this process. ` +
			'You cannot add, move or reorder steps, change a step key or handler, or rename a field key. ' +
			'Labels, formats, lookups, mappings, rules and step config can still be edited. ' +
			'To change the structure, create a new process definition.'
		);
	});

	ngOnInit(): void {
		this.route.paramMap
			.pipe(
				map(params => Number(params.get('id'))),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe(id => {
				if (!Number.isInteger(id) || id <= 0) {
					this.leaveWithMessage(NOT_FOUND_ERROR);
					return;
				}
				this.definitionId.set(id);
				this.loadDefinition();
			});
	}

	loadDefinition(): void {
		const id = this.definitionId();
		if (id === null) {
			return;
		}
		this.loadError.set(null);
		this.editor
			.load(id)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe({
				error: error => {
					if (apiErrorStatus(error) === 404) {
						this.leaveWithMessage('This process definition no longer exists.');
						return;
					}
					this.loadError.set(apiErrorMessage(error, 'The process definition could not be loaded.'));
				},
			});
	}

	goBack(): void {
		void this.router.navigate(['..'], { relativeTo: this.route });
	}

	isStepProtected(step: StepDefinitionDetail): boolean {
		return isProtectedStep(step, this.detail()?.name ?? '');
	}

	handlerFor(step: StepDefinitionDetail): HandlerInfo | undefined {
		return this.editor.handlerByKey().get(step.handlerKey);
	}

	// ── Steps ────────────────────────────────────────────────────────────────

	addStep(): void {
		this.openStepDialog(null, 'Add Step');
	}

	editStep(step: StepDefinitionDetail): void {
		this.openStepDialog(step, `Edit Step ${step.stepKey}`);
	}

	moveStep(step: StepDefinitionDetail, offset: -1 | 1): void {
		const detail = this.detail();
		const ordered = this.steps();
		const index = ordered.findIndex(candidate => candidate.id === step.id);
		const swapIndex = index + offset;
		if (!detail || index < 0 || swapIndex < 0 || swapIndex >= ordered.length) {
			return;
		}
		const stepIds = ordered.map(candidate => candidate.id);
		[stepIds[index], stepIds[swapIndex]] = [stepIds[swapIndex], stepIds[index]];
		this.runWrite(this.api.reorderSteps(detail.id, { stepIds }), `Step ${step.stepKey} moved.`);
	}

	deleteStep(step: StepDefinitionDetail): void {
		if (this.isLocked()) {
			return;
		}
		const fieldCount = step.fields.length;
		const ruleCount = step.dependencies.length;
		this.confirmThenRun(
			'Delete Step',
			`Delete step "${step.stepKey}" with its ${fieldCount} ${fieldCount === 1 ? 'field' : 'fields'} and ` +
				`${ruleCount} ${ruleCount === 1 ? 'rule' : 'rules'}? This cannot be undone.`,
			() => this.api.deleteStep(step.id),
			`Step ${step.stepKey} deleted.`,
		);
	}

	// ── Fields ───────────────────────────────────────────────────────────────

	addField(step: StepDefinitionDetail): void {
		this.openFieldDialog(step, null, `Add Field to ${step.stepKey}`);
	}

	editField(step: StepDefinitionDetail, field: FieldDefinitionAdmin): void {
		this.openFieldDialog(step, field, `Edit Field ${field.fieldKey}`);
	}

	deleteField(field: FieldDefinitionAdmin): void {
		this.confirmThenRun(
			'Delete Field',
			`Delete field "${field.fieldKey}"? Values already captured for it are kept. ` +
				'Rules that target it should be deleted or retargeted.',
			() => this.api.deleteField(field.id),
			`Field ${field.fieldKey} deleted.`,
		);
	}

	// ── Rules ────────────────────────────────────────────────────────────────

	addRule(step: StepDefinitionDetail): void {
		this.openRuleDialog(step, null, `Add Rule to ${step.stepKey}`);
	}

	editRule(step: StepDefinitionDetail, rule: FieldDependencyAdmin): void {
		this.openRuleDialog(step, rule, `Edit Rule on ${rule.targetFieldKey}`);
	}

	deleteRule(rule: FieldDependencyAdmin): void {
		this.confirmThenRun(
			'Delete Rule',
			`Delete this rule on "${rule.targetFieldKey}"? This cannot be undone.`,
			() => this.api.deleteDependency(rule.id),
			'Rule deleted.',
		);
	}

	// ── Helpers ──────────────────────────────────────────────────────────────

	private openStepDialog(step: StepDefinitionDetail | null, title: string): void {
		const detail = this.detail();
		if (!detail) {
			return;
		}
		this.dialogs
			.openDialog<StepFormDialogData, StepDefinitionDetail>(StepFormDialogComponent, title, STEP_DIALOG_WIDTH, {
				definitionId: detail.id,
				step,
				stepCount: detail.steps.length,
				isLocked: this.isLocked(),
				isProtected: step ? this.isStepProtected(step) : false,
				handlers: this.editor.handlers(),
				otherDefinitions: this.editor.otherDefinitions(),
			})
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(saved => {
				if (saved) {
					this.afterSave(step ? `Step ${saved.stepKey} saved.` : `Step ${saved.stepKey} added.`);
				}
			});
	}

	private openFieldDialog(step: StepDefinitionDetail, field: FieldDefinitionAdmin | null, title: string): void {
		this.dialogs
			.openDialog<FieldFormDialogData, FieldDefinitionAdmin>(
				FieldFormDialogComponent,
				title,
				FIELD_DIALOG_WIDTH,
				{
					step,
					field,
					processFieldKeys: this.editor.processFieldKeys(),
					lookupSources: this.editor.lookupSources(),
					processRules: this.editor.processRules(),
					isLocked: this.isLocked(),
					isProtected: !!field && this.isStepProtected(step),
				},
				{ fullscreenable: true },
			)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(saved => {
				if (saved) {
					this.afterSave(field ? `Field ${saved.fieldKey} saved.` : `Field ${saved.fieldKey} added.`);
				}
			});
	}

	private openRuleDialog(step: StepDefinitionDetail, rule: FieldDependencyAdmin | null, title: string): void {
		this.dialogs
			.openDialog<DependencyFormDialogData, FieldDependencyAdmin>(
				DependencyFormDialogComponent,
				title,
				RULE_DIALOG_WIDTH,
				{ step, dependency: rule },
				{ fullscreenable: true },
			)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(saved => {
				if (saved) {
					this.afterSave(rule ? 'Rule saved.' : 'Rule added.');
				}
			});
	}

	private confirmThenRun(
		title: string,
		message: string,
		request: () => Observable<unknown>,
		successMessage: string,
	): void {
		this.dialogs
			.confirm(title, message)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(confirmed => {
				if (confirmed) {
					this.runWrite(request(), successMessage);
				}
			});
	}

	/** Runs a write, then reloads the tree so sequence numbers and retargeted keys are current. */
	private runWrite(request: Observable<unknown>, successMessage: string): void {
		this.busy.set(true);
		request
			.pipe(
				switchMap(() => this.editor.reload()),
				finalize(() => this.busy.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				complete: () => this.toast.positive({ message: successMessage }),
				error: error => this.handleWriteError(error),
			});
	}

	private afterSave(successMessage: string): void {
		this.toast.positive({ message: successMessage });
		this.refresh();
	}

	private refresh(): void {
		this.busy.set(true);
		this.editor
			.reload()
			.pipe(
				finalize(() => this.busy.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({ error: error => this.handleWriteError(error) });
	}

	private handleWriteError(error: unknown): void {
		const status = apiErrorStatus(error);
		this.toast.negative({ message: status === 404 ? NOT_FOUND_ERROR : apiErrorMessage(error) });
		if (status === 404 || status === 409) {
			this.refresh();
		}
	}

	private leaveWithMessage(message: string): void {
		this.toast.negative({ message });
		this.goBack();
	}
}
