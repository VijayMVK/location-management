import { NgClass } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import {
    MAX_CHARACTER,
    NAVIGATION_INFO,
    ORGANIC_GROWTH_DIALOG_ACTIONS,
    ORGANIC_GROWTH_SCOPES
} from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import {
    IOrganicGrowthGeneralInfo,
    IOrganicGrowthImpactedLocationsRequest,
    IPanel,
    IReason,
    IRequestID,
    IRequestOrganicGrowth,
    OrganicGrowthPreSaveDialogResult
} from 'app/shared/models/organic-growth-general-info.model';
import { IOrganicGrowthHistoryParameter } from 'app/core/features/organic-growth/models/organic-growth.model';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { ClipboardService } from 'ngx-clipboard';
import { Observable } from 'rxjs';
import { concatMap, filter } from 'rxjs/operators';
import { YesNoPipe } from '../../../../../shared/pipes/yes-no.pipe';
import { OrganicGrowthOverviewDataService } from '../../services/organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { OrganicGrowthPreSaveDialogComponent } from '../organic-growth-pre-save-dialog/organic-growth-pre-save-dialog.component';
import { OrganicGrowthReasonsDialogComponent } from '../organic-growth-reasons-dialog/organic-growth-reasons-dialog.component';
import { OrganicGrowthHistoryDialogComponent } from '../organic-growth-history-dialog/organic-growth-history-dialog.component';
import { ILocationRelationsObject } from 'app/shared/models/location-relation-object.model';
import { HasRelationsPipe } from 'app/core/features/organic-growth/pipes/has-relations.pipe';
import { OrganicGrowthRelationsComponent } from '../organic-growth-relations/organic-growth-relations.component';

@Component({
    selector: 'jhi-organic-growth-overview-right-panel',
    templateUrl: './organic-growth-overview-right-panel.component.html',
    styleUrls: ['./organic-growth-overview-right-panel.component.scss'],
    standalone: true,
    imports: [MatTooltip, MatIcon, FaIconComponent, FormsModule, ReactiveFormsModule, MatFormField, MatSelect, MatOption, MatIconButton, MatSuffix, MatInput, NgClass, MatButton, YesNoPipe, ScopePipe, HasRelationsPipe, OrganicGrowthRelationsComponent]
})
export class OrganicGrowthOverviewRightPanelComponent implements OnInit {
    private readonly formBuilder = inject(FormBuilder);
    private readonly router = inject(Router);
    private readonly alertService = inject(AlertService);
    private readonly clipboardService = inject(ClipboardService);
    private readonly organicGrowthOverviewDataService = inject(OrganicGrowthOverviewDataService);
    private readonly organicGrowthOverviewService = inject(OrganicGrowthOverviewService);
    private readonly helperService = inject(HelperService);
    private readonly lockUtilsService = inject(LockUtilsService);

    @Input() set panelData(value: IPanel) {
        this.isPanelInEditMode = value.mode === RIGHT_PANEL_OPENING_MODS.EDIT;
        this.id = value.id;
        if(this.isPanelInEditMode) {
            this.lockUtilsService.listenToLockExtension(this.id, RESOURCE_TYPE.ORGANIC_GROWTH);
        }
        this.getOrganicGrowthById();
    }
    @Output() rightPanelClosed = new EventEmitter<boolean>();

    id: number;
    ogForm: FormGroup;
    isPanelInEditMode: boolean;
    hasBeenCopied: boolean;
    organicGrowthData: IOrganicGrowthGeneralInfo;
    ORGANIC_GROWTH_SCOPES = ORGANIC_GROWTH_SCOPES;
    NAVIGATION_INFO = NAVIGATION_INFO;
    reasons: IReason[] = [];
    scopes: string[] = [ORGANIC_GROWTH_SCOPES.IN_SCOPE, ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE];
    adjustmentReason: string;
    relations: ILocationRelationsObject;
    private previousScope: string | null = null;
    private readonly reasonsDialogWidth = '900px';
    private readonly impactedLocationDialogWidth = '80vw';

    private readonly dialog = inject(MatDialog);
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.instantiateFormControl();
        this.getAdjustmentReasons();
        this.listenToScopeChanges();
    }

    instantiateFormControl(): void {
        this.ogForm = this.formBuilder.group({
            included: new FormControl(''),
            ogScope: new FormControl('', Validators.required),
            adjustmentReason: new FormControl({ value: '',disabled: true}),
            comments: new FormControl('', Validators.maxLength(MAX_CHARACTER))
        });
    }

    private listenToScopeChanges(): void {
        this.ogFormControl.ogScope.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((scope: string) => {
            const isNotInScope = scope === ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE;
            const isTransitionNotInScopeToInScope =
                this.previousScope === ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE && scope === ORGANIC_GROWTH_SCOPES.IN_SCOPE;

            if (isNotInScope) {
                this.ogFormControl.adjustmentReason.enable({ emitEvent: false });
                this.ogFormControl.adjustmentReason.setValidators(Validators.required);
            } else {
                if (isTransitionNotInScopeToInScope) {
                    this.clearAdjustmentReason();
                }
                this.ogFormControl.adjustmentReason.disable({ emitEvent: false });
                this.ogFormControl.adjustmentReason.clearValidators();
            }

            this.ogFormControl.adjustmentReason.updateValueAndValidity({ emitEvent: false });
            this.previousScope = scope;
        });
    }

    get ogFormControl() {
        return this.ogForm.controls;
    }

    navigateToLocationView(): void {
        this.router.navigate([`/locations/view/${this.organicGrowthData.location.locationId}`]);
    }

    assignValues(): void {
        this.ogForm.setValue({
            included: this.organicGrowthData.isIncluded ?? null,
            ogScope: this.organicGrowthData.isInScope ? ORGANIC_GROWTH_SCOPES.IN_SCOPE : ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE,
            adjustmentReason: this.organicGrowthData.reason ?? null,
            comments: this.organicGrowthData.ogComments ?? ''
        });
    }

    clearAdjustmentReason(): void {
        this.ogFormControl.adjustmentReason.reset();
        this.ogForm.markAsDirty();
    }

    private getOrganicGrowthById(): void {
        const param: IRequestID = {
            id: this.id
        };
        this.organicGrowthOverviewService
            .getOrganicGrowthById(param)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.organicGrowthData = resp.organicGrowthStageDTO;
                this.relations = resp.locationRelations;
                this.assignValues();
                this.setAdjustmentReason();
            });
    }

    private setAdjustmentReason(): void {
        if(!this.isPanelInEditMode) {
            this.adjustmentReason = [
                this.organicGrowthData?.reason?.adjustmentReasonCode,
                this.organicGrowthData?.reason?.adjustmentReasonDescription
            ].filter(part => !!part).join(' - ');
        }
    }

    private getAdjustmentReasons(): void {
        this.organicGrowthOverviewService
            .getReasons()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.reasons = this.helperService.addLabelToElements(resp, ['adjustmentReasonCode','adjustmentReasonDescription']);
            });
    }

    save(impactedLocationIds?: number[]): Observable<IRequestOrganicGrowth> {
        const body: IRequestOrganicGrowth = {
            id: this.id,
            isInScope: this.ogFormControl.ogScope.value === ORGANIC_GROWTH_SCOPES.IN_SCOPE,
            comments: this.ogFormControl.comments.value,
            reasonId: this.ogFormControl.adjustmentReason?.value?.id,
            ...(impactedLocationIds == null ? {} : { impactedLocationIds })
        };
        return this.organicGrowthOverviewService.saveOrganicGrowth(body);
    }

    getImpactedLocations(): void {
        const params: IOrganicGrowthImpactedLocationsRequest = {
            id: this.id,
            newAdjustmentReason: this.ogFormControl.adjustmentReason?.value?.id ?? '',
            newScope: this.ogFormControl.ogScope.value === ORGANIC_GROWTH_SCOPES.IN_SCOPE
        };

        this.organicGrowthOverviewService.getImpactedLocations(params).pipe(
            concatMap(response => {
                if (!response?.needsConfirmation) {
                    return this.save();
                }

                return this.dialog.open(OrganicGrowthPreSaveDialogComponent, {
                    data: { locations: response?.locations ?? [] },
                    width: this.impactedLocationDialogWidth,
                    autoFocus: false,
                    restoreFocus: false
                }).afterClosed().pipe(
                    filter((result): result is OrganicGrowthPreSaveDialogResult =>
                        result?.action === ORGANIC_GROWTH_DIALOG_ACTIONS.CONFIRM),
                    concatMap(result => this.save(result.impactedLocationIds))
                );
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe({
            next: () => {
                this.onSuccess();
                this.close();
            },
            error: () => this.onError()
        });
    }

    close(): void {
        this.rightPanelClosed.emit(true);
    }

    onSuccess(): void {
        const successMessage = `The organic growth data has been successfully saved!`;
        this.organicGrowthOverviewDataService.setTableRowsRefresh();
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        this.alertService.error(`The organic growth data could not be saved!`, null, null);
    }

    compareObjects(o1: any, o2: any): boolean {
        if (o1?.id && o2?.id) {
            return o1.id === o2.id;
        } else {
            return o1 === o2;
        }
    }

    copyToClipboard(globalCode: string): void {
        this.hasBeenCopied = true;
        this.clipboardService.copy(globalCode);
        setTimeout(() => {
            this.hasBeenCopied = false;
        }, 1500);
    }

    openReasonsDialog(): void {
        this.dialog.open(
            OrganicGrowthReasonsDialogComponent,
            {
                data: { reasons: this.reasons },
                width: this.reasonsDialogWidth,
                autoFocus: false,
                restoreFocus: false
            }
        ).afterClosed()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((resp: IReason) => {
            if (!resp) {
                return;
            }
            this.ogFormControl.adjustmentReason.setValue(resp);
            this.ogForm.markAsDirty();
        });
    }

    openHistoryPopUp(selectedField: string, label: string, ogId: number): void {
        const requestParam: IOrganicGrowthHistoryParameter = {
            fieldName: selectedField,
            ogId
        };

        this.organicGrowthOverviewService.getHistory(requestParam)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: history => {
                    this.dialog.open(OrganicGrowthHistoryDialogComponent, {
                        data: { selectedField, label, ogId, history },
                        width: '700px',
                    });
                },
                error: () => {
                    this.alertService.error('The history data could not be loaded!', null, null);
                }
            });
    }
}
