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
import {
	GridBodyCell,
	GridBodyRow,
	GridEmptyColumn,
	GridModule,
	IGridColumn,
} from '@avolta-ag/ng-library/components/grid';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { PageHeader } from '@avolta-ag/ng-library/components/page-header';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { Toast } from '@avolta-ag/ng-library/overlays/toast';
import { finalize } from 'rxjs';
import { CREATE_DIALOG_WIDTH } from '../../constants/site-creation-admin.constants';
import { ProcessDefinitionRow, ProcessDefinitionSummary } from '../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../services/site-creation-admin-api.service';
import { SiteCreationAdminDialogService } from '../../services/site-creation-admin-dialog.service';
import { apiErrorMessage } from '../../utils/server-error.utils';
import { gridScrollHeight } from '../../utils/site-creation-admin.utils';
import { CreateProcessDefinitionDialogComponent } from './create-process-definition-dialog/create-process-definition-dialog.component';
import {
	PROCESS_DEFINITION_COLUMNS,
	PROCESS_DEFINITION_MAX_VISIBLE_ROWS,
	PROCESS_DEFINITION_PAGE_SIZE_OPTIONS,
} from './process-definitions.constants';

@Component({
	selector: 'app-process-definitions',
	standalone: true,
	imports: [PageHeader, Icon, Button, Tooltip, Alert, GridModule, GridBodyRow, GridBodyCell, GridEmptyColumn],
	templateUrl: './process-definitions.component.html',
	styleUrls: ['../site-creation-admin-common.scss', './process-definitions.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class ProcessDefinitionsComponent implements OnInit {
	@HostBinding('class') readonly hostClass = 'process-definitions';

	private readonly api = inject(SiteCreationAdminApiService);
	private readonly dialogs = inject(SiteCreationAdminDialogService);
	private readonly toast = inject(Toast);
	private readonly router = inject(Router);
	private readonly route = inject(ActivatedRoute);
	private readonly destroyRef = inject(DestroyRef);

	readonly columns: IGridColumn<ProcessDefinitionRow>[] = PROCESS_DEFINITION_COLUMNS;
	readonly pageSizeOptions = PROCESS_DEFINITION_PAGE_SIZE_OPTIONS;

	readonly definitions = signal<ProcessDefinitionSummary[]>([]);
	readonly loading = signal(false);
	readonly loadError = signal<string | null>(null);

	readonly rows = computed<ProcessDefinitionRow[]>(() =>
		this.definitions()
			.map(definition => ({ ...definition, actions: '' }))
			.sort((a, b) => a.name.localeCompare(b.name) || a.version - b.version),
	);

	readonly scrollHeight = computed(() =>
		gridScrollHeight(this.rows().length, PROCESS_DEFINITION_MAX_VISIBLE_ROWS),
	);

	ngOnInit(): void {
		this.loadDefinitions();
	}

	loadDefinitions(): void {
		this.loading.set(true);
		this.loadError.set(null);
		this.api
			.getProcessDefinitions()
			.pipe(
				finalize(() => this.loading.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: definitions => this.definitions.set(definitions),
				error: error =>
					this.loadError.set(apiErrorMessage(error, 'Process definitions could not be loaded.')),
			});
	}

	openCreateDialog(): void {
		this.dialogs
			.openDialog<null, ProcessDefinitionSummary>(
				CreateProcessDefinitionDialogComponent,
				'New Process Definition',
				CREATE_DIALOG_WIDTH,
				null,
			)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(created => {
				if (!created) {
					return;
				}
				this.toast.positive({ message: `Process definition "${created.name}" created.` });
				this.openEditor(created.id);
			});
	}

	openEditor(id: number): void {
		void this.router.navigate([id], { relativeTo: this.route });
	}
}
