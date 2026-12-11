import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SITE_CREATION_ADMIN_API_URL } from '../constants/site-creation-admin.constants';
import {
	CreateProcessDefinitionRequest,
	FieldDefinitionAdmin,
	FieldDependencyAdmin,
	HandlerInfo,
	LookupSource,
	ProcessDefinitionDetail,
	ProcessDefinitionSummary,
	ReorderStepsRequest,
	StepDefinitionDetail,
	UpsertDependencyRequest,
	UpsertFieldRequest,
	UpsertStepRequest,
} from '../models/site-creation-admin.model';

@Injectable({ providedIn: 'root' })
export class SiteCreationAdminApiService {
	private readonly http = inject(HttpClient);

	getHandlers(): Observable<HandlerInfo[]> {
		return this.http.get<HandlerInfo[]>(`${SITE_CREATION_ADMIN_API_URL}handlers/details`);
	}

	getLookupSources(): Observable<LookupSource[]> {
		return this.http.get<LookupSource[]>(`${SITE_CREATION_ADMIN_API_URL}lookup-sources`);
	}

	getProcessDefinitions(): Observable<ProcessDefinitionSummary[]> {
		return this.http.get<ProcessDefinitionSummary[]>(`${SITE_CREATION_ADMIN_API_URL}process-definitions`);
	}

	createProcessDefinition(request: CreateProcessDefinitionRequest): Observable<ProcessDefinitionSummary> {
		return this.http.post<ProcessDefinitionSummary>(`${SITE_CREATION_ADMIN_API_URL}process-definitions`, request);
	}

	getProcessDefinition(id: number): Observable<ProcessDefinitionDetail> {
		return this.http.get<ProcessDefinitionDetail>(`${SITE_CREATION_ADMIN_API_URL}process-definitions/${id}`);
	}

	createStep(definitionId: number, request: UpsertStepRequest): Observable<StepDefinitionDetail> {
		return this.http.post<StepDefinitionDetail>(
			`${SITE_CREATION_ADMIN_API_URL}process-definitions/${definitionId}/steps`,
			request,
		);
	}

	reorderSteps(definitionId: number, request: ReorderStepsRequest): Observable<StepDefinitionDetail[]> {
		return this.http.put<StepDefinitionDetail[]>(
			`${SITE_CREATION_ADMIN_API_URL}process-definitions/${definitionId}/steps/order`,
			request,
		);
	}

	updateStep(stepId: number, request: UpsertStepRequest): Observable<StepDefinitionDetail> {
		return this.http.put<StepDefinitionDetail>(`${SITE_CREATION_ADMIN_API_URL}steps/${stepId}`, request);
	}

	deleteStep(stepId: number): Observable<void> {
		return this.http.delete<void>(`${SITE_CREATION_ADMIN_API_URL}steps/${stepId}`);
	}

	createField(stepId: number, request: UpsertFieldRequest): Observable<FieldDefinitionAdmin> {
		return this.http.post<FieldDefinitionAdmin>(`${SITE_CREATION_ADMIN_API_URL}steps/${stepId}/fields`, request);
	}

	updateField(fieldId: number, request: UpsertFieldRequest): Observable<FieldDefinitionAdmin> {
		return this.http.put<FieldDefinitionAdmin>(`${SITE_CREATION_ADMIN_API_URL}fields/${fieldId}`, request);
	}

	deleteField(fieldId: number): Observable<void> {
		return this.http.delete<void>(`${SITE_CREATION_ADMIN_API_URL}fields/${fieldId}`);
	}

	createDependency(stepId: number, request: UpsertDependencyRequest): Observable<FieldDependencyAdmin> {
		return this.http.post<FieldDependencyAdmin>(
			`${SITE_CREATION_ADMIN_API_URL}steps/${stepId}/dependencies`,
			request,
		);
	}

	updateDependency(dependencyId: number, request: UpsertDependencyRequest): Observable<FieldDependencyAdmin> {
		return this.http.put<FieldDependencyAdmin>(
			`${SITE_CREATION_ADMIN_API_URL}dependencies/${dependencyId}`,
			request,
		);
	}

	deleteDependency(dependencyId: number): Observable<void> {
		return this.http.delete<void>(`${SITE_CREATION_ADMIN_API_URL}dependencies/${dependencyId}`);
	}
}
