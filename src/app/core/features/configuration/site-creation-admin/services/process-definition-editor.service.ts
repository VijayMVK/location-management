import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, forkJoin, map, Observable, of, tap } from 'rxjs';
import {
	FieldDependencyAdmin,
	HandlerInfo,
	LookupSource,
	ProcessDefinitionDetail,
	ProcessDefinitionSummary,
} from '../models/site-creation-admin.model';
import { uniqueSorted } from '../utils/site-creation-admin.utils';
import { SiteCreationAdminApiService } from './site-creation-admin-api.service';

/** Page-scoped state of the Process Definition Editor; provided by the editor component. */
@Injectable()
export class ProcessDefinitionEditorService {
	private readonly api = inject(SiteCreationAdminApiService);

	readonly detail = signal<ProcessDefinitionDetail | null>(null);
	readonly handlers = signal<HandlerInfo[]>([]);
	readonly lookupSources = signal<LookupSource[]>([]);
	readonly definitions = signal<ProcessDefinitionSummary[]>([]);
	readonly loading = signal(false);

	readonly isLocked = computed(() => (this.detail()?.instanceCount ?? 0) > 0);

	readonly processFieldKeys = computed(() =>
		uniqueSorted(
			(this.detail()?.steps ?? []).reduce<string[]>(
				(keys, step) => keys.concat(step.fields.map(field => field.fieldKey)),
				[],
			),
		),
	);

	readonly processRules = computed(() =>
		(this.detail()?.steps ?? []).reduce<FieldDependencyAdmin[]>(
			(rules, step) => rules.concat(step.dependencies),
			[],
		),
	);

	readonly handlerByKey = computed(
		() => new Map(this.handlers().map(handler => [handler.key, handler] as [string, HandlerInfo])),
	);

	readonly otherDefinitions = computed(() =>
		this.definitions()
			.filter(definition => definition.id !== this.detail()?.id)
			.sort((a, b) => a.name.localeCompare(b.name)),
	);

	/** Loads the process tree with the reference data; reference lists fall back to empty on failure. */
	load(id: number): Observable<ProcessDefinitionDetail> {
		this.loading.set(true);
		return forkJoin({
			detail: this.api.getProcessDefinition(id),
			handlers: this.api.getHandlers().pipe(catchError(() => of<HandlerInfo[]>([]))),
			lookupSources: this.api.getLookupSources().pipe(catchError(() => of<LookupSource[]>([]))),
			definitions: this.api
				.getProcessDefinitions()
				.pipe(catchError(() => of<ProcessDefinitionSummary[]>([]))),
		}).pipe(
			tap(result => {
				this.detail.set(result.detail);
				this.handlers.set(result.handlers);
				this.lookupSources.set(result.lookupSources);
				this.definitions.set(result.definitions);
			}),
			map(result => result.detail),
			finalize(() => this.loading.set(false)),
		);
	}

	/** Reloads only the process tree, after a successful write. */
	reload(): Observable<ProcessDefinitionDetail> {
		const id = this.detail()?.id;
		if (id === undefined) {
			return of();
		}
		return this.api.getProcessDefinition(id).pipe(tap(detail => this.detail.set(detail)));
	}
}
