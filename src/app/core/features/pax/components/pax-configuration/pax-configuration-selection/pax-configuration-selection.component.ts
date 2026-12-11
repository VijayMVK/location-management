import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, EventEmitter, inject, Output, signal, Signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { CONFIGURATION_OPTIONS } from 'app/shared/constants/configuration-options.constants';
import { DROPDOWN_LIST_SIZE } from 'app/shared/constants/pagination.constants';
import { ICompany } from 'app/shared/models/company.model';
import { ICountry } from 'app/shared/models/country.model';
import { IOperation } from 'app/shared/models/operation.model';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IRegion } from 'app/shared/models/region.model';
import { Subject } from 'rxjs';
import { distinctUntilChanged, startWith, switchMap } from 'rxjs/operators';
import { ByCountryParams } from '../../../pax.constants';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';

interface PaxConfigurationSelectionForm {
    configurationLevel: FormControl<string | null>;
    subregion: FormControl<IRegion | null>;
    country: FormControl<ICountry | null>;
    company: FormControl<ICompany | null>;
    operation: FormControl<IOperation | null>;
}

@Component({
    selector: 'jhi-configuration-selection',
    templateUrl: './pax-configuration-selection.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, MatRadioGroup, MatRadioButton, MatFormField, MatInput, MatAutocompleteTrigger, MatAutocomplete, MatOption, MatIconButton, MatSuffix, MatIcon, MatError, MatTooltip, MatButton, FaIconComponent]
})
export class PaxConfigurationSelectionComponent {
    @Output() configurationChanged = new EventEmitter<IPaxConfigurationSelection>();

    readonly configurationSelectionForm: FormGroup<PaxConfigurationSelectionForm>;

    get selectedConfigurationLevel(): string | null {
        return this.configurationSelectionForm.controls.configurationLevel.value;
    }

    get selectedSubregion(): IRegion | null {
        return this.configurationSelectionForm.controls.subregion.value;
    }

    get selectedCountry(): ICountry | null {
        return this.configurationSelectionForm.controls.country.value;
    }

    get selectedCompany(): ICompany | null {
        return this.configurationSelectionForm.controls.company.value;
    }

    get selectedOperation(): IOperation | null {
        return this.configurationSelectionForm.controls.operation.value;
    }

    readonly locationManagementTrackByService = inject(LocationManagementTrackByService);

    readonly configurationLevelOptions = signal(CONFIGURATION_OPTIONS);
    readonly visibleSubregions = signal<IRegion[]>([]);
    readonly visibleCountries = signal<ICountry[]>([]);
    readonly visibleCompanies = signal<ICompany[]>([]);
    readonly visibleOperations = signal<IOperation[]>([]);
    readonly isViewDisabled = signal<boolean>(false);

    readonly isSubregionVisible = computed(() => this.isConfigurationOnLevel('COUNTRY') || this.isConfigurationOnLevel('COMPANY') || this.isConfigurationOnLevel('OPERATION'));
    readonly isCountryVisible = computed(() => this.isSubregionVisible());
    readonly isCompanyVisible = computed(() => this.isConfigurationOnLevel('COMPANY'));
    readonly isOperationVisible = computed(() => this.isConfigurationOnLevel('OPERATION'));
    readonly isSubregionDisabled = computed(() => !this.configurationLevel() || this.hasOnlyOneSubregion());
    readonly isCountryDisabled = computed(() => !this.subregion() || this.hasOnlyOneCountry());
    readonly isCompanyDisabled = computed(() => !this.country() || this.hasOnlyOneCompany());
    readonly isOperationDisabled = computed(() => {
        if (this.hasOnlyOneOperation()) {
            return true;
        }
        return this.isCompanyVisible() ? !this.company() : !this.country();
    });
    readonly isOperationTooltipDisabled = computed(() => this.isCompanyVisible() ? !!this.company() : !!this.country());

    private readonly subregions = signal<IRegion[]>([]);
    private readonly countries = signal<ICountry[]>([]);
    private readonly companies = signal<ICompany[]>([]);
    private readonly operations = signal<IOperation[]>([]);
    private readonly configurationLevel: Signal<string | null>;
    private readonly subregion: Signal<IRegion | null>;
    private readonly country: Signal<ICountry | null>;
    private readonly company: Signal<ICompany | null>;
    private configuration: IPaxOverviewSelection;
    private configurationEmitted: boolean;
    private forceOperationsByCountry: boolean;

    private readonly companiesByCountryParams$ = new Subject<ByCountryParams>();
    private readonly operationsByCountryParams$ = new Subject<ByCountryParams>();

    private readonly paxConfigService = inject(PaxConfigurationService);
    private readonly helperService = inject(HelperService);
    private readonly router = inject(Router);
    private readonly formBuilder = inject(FormBuilder);
    private readonly destroyRef = inject(DestroyRef);

    constructor() {
        this.configurationSelectionForm = this.formBuilder.group<PaxConfigurationSelectionForm>({
            configurationLevel: this.formBuilder.control<string | null>(null, { validators: [Validators.required] }),
            subregion: this.formBuilder.control<IRegion | null>(null, { validators: [Validators.required] }),
            country: this.formBuilder.control<ICountry | null>(null, { validators: [Validators.required] }),
            company: this.formBuilder.control<ICompany | null>(null, { validators: [Validators.required] }),
            operation: this.formBuilder.control<IOperation | null>(null, { validators: [Validators.required] }),
        });
        this.configurationLevel = this.toFormValueSignal(this.configurationSelectionForm.controls.configurationLevel);
        this.subregion = this.toFormValueSignal(this.configurationSelectionForm.controls.subregion);
        this.country = this.toFormValueSignal(this.configurationSelectionForm.controls.country);
        this.company = this.toFormValueSignal(this.configurationSelectionForm.controls.company);
        this.getConfigurationFromState();

        this.refreshViewDisabledState();

        this.configurationSelectionForm.statusChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                if (this.configurationEmitted) {
                    this.closeVersionsOverview();
                }
                this.refreshViewDisabledState();
            });

        this.companiesByCountryParams$.pipe(
            distinctUntilChanged((a, b) => b.force ? false : a.countryId === b.countryId && a.subregionId === b.subregionId),
            switchMap(params => {
                this.companies.set([]);
                return this.paxConfigService.getCompaniesByCountry({
                    countryIds: params.countryId,
                    subregionIds: params.subregionId
                });
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(resp => this.onCompaniesLoaded(resp.body));

        this.operationsByCountryParams$.pipe(
            distinctUntilChanged((a, b) => b.force ? false : a.countryId === b.countryId && a.subregionId === b.subregionId),
            switchMap(params => {
                this.operations.set([]);
                return this.paxConfigService.getOperationsByCountry(params);
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(resp => this.onOperationsLoaded(resp.body));

        effect(
            () => {
                this.syncControlDisabledState('subregion', this.isSubregionDisabled());
                this.syncControlDisabledState('country', this.isCountryDisabled());
                this.syncControlDisabledState('company', this.isCompanyDisabled());
                this.syncControlDisabledState('operation', this.isOperationDisabled());
                
                this.refreshViewDisabledState();
            },
            { allowSignalWrites: true },
        );
    }

    private refreshViewDisabledState(): void {
        this.isViewDisabled.set(this.configurationSelectionForm.status !== 'VALID' || !!this.configurationEmitted);
    }

    private syncControlDisabledState(
        controlName: 'subregion' | 'country' | 'company' | 'operation',
        shouldDisable: boolean,
    ): void {
        const control = this.configurationSelectionForm.controls[controlName];
        if (shouldDisable && control.enabled) {
            control.disable({ emitEvent: false });
        }

        if (!shouldDisable && control.disabled) {
            control.enable({ emitEvent: false });
        }
    }

    private getConfigurationFromState(): void {
        if (!this.router.getCurrentNavigation()?.extras?.state) {
            return;
        }
        this.mapConfiguration();
    }

    private mapConfiguration(): void {
        this.configuration = this.router.getCurrentNavigation().extras.state.configuration;
        if (this.configuration?.companies?.length === 1) {
            this.configurationSelectionForm.patchValue({ configurationLevel: 'COMPANY' }, { emitEvent: true });
        } else if (this.configuration.companies && this.configuration.companies.length !== 1) {
            this.configurationSelectionForm.patchValue({ configurationLevel: 'COUNTRY' }, { emitEvent: true });
        }
        this.onConfigurationLevelChange();
    }

    private getSubregions(): void {
        this.paxConfigService.getSubregions().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.subregions.set(this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name'], 'shortName'));
            if (this.hasOnlyOneSubregion()) {
                this.configurationSelectionForm.patchValue({ subregion: this.subregions()[0] }, { emitEvent: true });
                if (this.isCountryVisible()) {
                    this.getCountriesByCluster();
                } else if (this.configuration?.subregions) {
                    this.configurationSelectionForm.patchValue({ subregion: this.configuration.subregions[0] }, { emitEvent: true });
                    this.getCountriesByCluster();
                }
            } else if (this.configuration?.subregions) {
                this.configurationSelectionForm.patchValue({ subregion: this.configuration.subregions[0] }, { emitEvent: true });
                if (this.isCountryVisible()) {
                    this.getCountriesByCluster();
                } else {
                    delete this.configuration;
                }
            }
        });
    }

    private getCountriesByCluster(): void {
        const params = {
            subregionIds: this.selectedSubregion.id
        };

        this.paxConfigService.getCountriesBySubregion(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.countries.set(this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']));
            if (this.hasOnlyOneCountry()) {
                this.configurationSelectionForm.patchValue({ country: this.countries()[0] }, { emitEvent: true });
                if (this.configuration && !this.isCompanyVisible()) {
                    setTimeout(() => {
                        this.emitConfiguration();
                        delete this.configuration;
                    });
                } else if (this.isCompanyVisible()) {
                    this.getCompaniesByCountry();
                } else if (this.isOperationVisible()) {
                    this.getOperationsByCountry();
                } else if (this.configuration?.countries) {
                    this.configurationSelectionForm.patchValue({ country: this.configuration.countries[0] }, { emitEvent: true });
                    this.getCompaniesByCountry();
                }
            } else if (this.configuration?.countries) {
                this.configurationSelectionForm.patchValue({ country: this.configuration.countries[0] }, { emitEvent: true });
                if (this.isCompanyVisible()) {
                    this.getCompaniesByCountry();
                } else {
                    setTimeout(() => {
                        this.emitConfiguration();
                        delete this.configuration;
                    });
                }
            }
        });
    }

    private getCompaniesByCountry(force = false): void {
        this.companiesByCountryParams$.next({
            countryId: this.selectedCountry.id,
            subregionId: this.selectedSubregion.id,
            force
        });
    }

    private getOperationsByCompany(): void {
        const params = {
            companyId: this.selectedCompany.id
        };

        this.paxConfigService.getOperationsByCompany(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.operations.set(this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']));
            if (this.hasOnlyOneOperation()) {
                this.configurationSelectionForm.patchValue({ operation: this.operations()[0] }, { emitEvent: true });
            } else if (this.operations().length >= 1) {
                this.clearOperation();
            }
        });
    }

    onSubregionChange(): void {
        if (this.isCountryVisible()) {
            this.getCountriesByCluster();
            this.clearCountryAndSubfields();
        }
    }

    onCountryChange(): void {
        if (this.isCompanyVisible()) {
            this.getCompaniesByCountry();
            this.clearCompanyAndSubfields();
        } else if (!this.isCompanyVisible() && this.isConfigurationOnLevel('OPERATION')) {
            this.getOperationsByCountry();
        }
    }

    private getOperationsByCountry(force?: boolean): void {
        this.operationsByCountryParams$.next({
            countryId: this.selectedCountry.id,
            subregionId: this.selectedSubregion.id,
            force: force ?? this.forceOperationsByCountry
        });
        this.forceOperationsByCountry = false;
    }

    onCompanyChange(): void {
        if (this.isOperationVisible()) {
            this.getOperationsByCompany();
            this.clearOperationAndSubfields();
        }
    }

    onConfigurationLevelChange(): void {
        this.updateRequiredValidators();

        const countryLevel = this.configurationLevelOptions().find(level => level.value === 'COUNTRY');
        const companyLevel = this.configurationLevelOptions().find(level => level.value === 'COMPANY');
        const operationLevel = this.configurationLevelOptions().find(level => level.value === 'OPERATION');

        switch (this.selectedConfigurationLevel) {
            case countryLevel.value:
                this.clearCompanyAndSubfields();
                break;
            case companyLevel.value:
                this.clearOperationAndSubfields();
                break;
            case operationLevel.value:
                this.clearCompany();
                break;
        }

        if (!!this.selectedCompany && this.isOperationVisible()) {
            this.getOperationsByCompany();
            return;
        }

        if (!!this.selectedCountry && this.isCompanyVisible()) {
            this.getCompaniesByCountry(true);
            return;
        }

        if (!!this.selectedCountry && this.isOperationVisible()) {
            this.getOperationsByCountry(true);
            return;
        }

        if (!!this.selectedSubregion && this.isCountryVisible()) {
            this.getCountriesByCluster();
            return;
        }

        if (!!this.selectedConfigurationLevel && this.isSubregionVisible()) {
            this.getSubregions();
        }
    }

    private updateRequiredValidators(): void {
        const requiredControls = {
            COUNTRY: ['subregion', 'country'],
            COMPANY: ['subregion', 'country', 'company'],
            OPERATION: ['subregion', 'country', 'operation']
        } as const;
        const controls = this.configurationSelectionForm.controls;
        const requiredControlNames = requiredControls[this.selectedConfigurationLevel] ?? [];

        for (const controlName of ['subregion', 'country', 'company', 'operation'] as const) {
            const control = controls[controlName];
            const validators = requiredControlNames.includes(controlName) ? [Validators.required] : [];
            control.setValidators(validators);
            control.updateValueAndValidity({ emitEvent: false });
        }
    }

    private isConfigurationOnLevel(levelName: string): boolean {
        return this.configurationLevel() === levelName;
    }

    private hasOnlyOneSubregion(): boolean {
        return this.subregions().length === 1;
    }

    private hasOnlyOneCompany(): boolean {
        return this.companies().length === 1;
    }

    private hasOnlyOneCountry(): boolean {
        return this.countries().length === 1;
    }

    private hasOnlyOneOperation(): boolean {
        return this.operations().length === 1;
    }

    private clearSubregion(): void {
        this.configurationSelectionForm.patchValue({ subregion: null }, { emitEvent: true });
        this.clearCountry();
        this.clearCompany();
    }

    private clearCountry(): void {
        this.configurationSelectionForm.patchValue({ country: null }, { emitEvent: true });
        this.clearCompany();
    }

    private clearCompany(): void {
        this.configurationSelectionForm.patchValue({ company: null }, { emitEvent: true });
        this.configurationSelectionForm.controls.company.reset(null);
    }

    private clearOperation(): void {
        this.configurationSelectionForm.patchValue({ operation: null }, { emitEvent: true });
        this.configurationSelectionForm.controls.operation.reset(null);
    }

    clearSubregionAndSubfields(): void {
        this.clearSubregion();
        this.clearCountry();
        this.clearCompany();
        this.clearOperation();
    }

    clearCountryAndSubfields(): void {
        this.forceOperationsByCountry = true;
        this.clearCountry();
        this.clearCompany();
        this.clearOperation();
    }

    clearCompanyAndSubfields(): void {
        this.clearCompany();
        this.clearOperation();
    }

    clearOperationAndSubfields(): void {
        this.clearOperation();
    }

    searchDisplayFn(option: any): string {
        return option ? option['label'] || option['description'] || option['name'] : '';
    }

    onAutocompleteFocus(visibleListName: string, entireListName: string): void {
        this.getVisibleList(visibleListName).set([...this.getEntireList(entireListName)]);
    }

    onAutocompleteSearch(visibleListName: string, entireListName: string, event: any): void {
        const query = event.target.value;
        this.getVisibleList(visibleListName).set(this.getEntireList(entireListName)
            .filter(option => option.label.toLowerCase().includes(query.toLowerCase()))
            .slice(0, DROPDOWN_LIST_SIZE));
    }

    onAutocompleteBlur(selectedValue: any, clearMethod: string): void {
        if (typeof selectedValue === 'string') {
            this[clearMethod]();
        }
    }

    private getVisibleList(listName: string) {
        switch (listName) {
            case 'visibleSubregions': return this.visibleSubregions;
            case 'visibleCountries': return this.visibleCountries;
            case 'visibleCompanies': return this.visibleCompanies;
            case 'visibleOperations': return this.visibleOperations;
            default: throw new Error(`Unknown visible autocomplete list: ${listName}`);
        }
    }

    private getEntireList(listName: string): Array<IRegion | ICountry | ICompany | IOperation> {
        switch (listName) {
            case 'subregions': return this.subregions();
            case 'countries': return this.countries();
            case 'companies': return this.companies();
            case 'operations': return this.operations();
            default: throw new Error(`Unknown autocomplete list: ${listName}`);
        }
    }

    private toFormValueSignal<T>(control: FormControl<T>): Signal<T> {
        return toSignal(control.valueChanges.pipe(startWith(control.value)), { initialValue: control.value });
    }

    emitConfiguration(): void {
        const configData: IPaxConfigurationSelection = {
            subregion: this.selectedSubregion,
            country: this.selectedCountry,
            company: this.selectedCompany,
            operation: this.selectedOperation
        };
        this.configurationChanged.emit(configData);
        this.configurationEmitted = true;
    }

    private closeVersionsOverview(): void {
        this.configurationChanged.emit(null);
        this.configurationEmitted = false;
    }

    private onCompaniesLoaded(companies: ICompany[]): void {
        this.companies.set(this.helperService.addLabelAndSortByCode(companies, ['code', 'name']));
        if (this.hasOnlyOneCompany()) {
            this.configurationSelectionForm.patchValue({ company: this.companies()[0] }, { emitEvent: true });
            if (this.configuration && !this.isOperationVisible()) {
                setTimeout(() => {
                    this.emitConfiguration();
                });
            } else if (this.isOperationVisible()) {
                this.getOperationsByCompany();
            }
        } else if (this.configuration?.companies) {
            this.configurationSelectionForm.patchValue({ company: this.configuration.companies[0] }, { emitEvent: true });
            if (this.isOperationVisible()) {
                this.getOperationsByCompany();
            } else {
                setTimeout(() => {
                    this.emitConfiguration();
                });
            }
        }
        delete this.configuration;
    }

    private onOperationsLoaded(operations: IOperation[]): void {
        this.operations.set(this.helperService.addLabelAndSortByCode(operations, ['code', 'name']));
        if (this.hasOnlyOneOperation()) {
            this.configurationSelectionForm.patchValue({ operation: this.operations()[0] }, { emitEvent: true });
        } else if (this.operations().length >= 1) {
            this.clearOperation();
        }
    }
}
