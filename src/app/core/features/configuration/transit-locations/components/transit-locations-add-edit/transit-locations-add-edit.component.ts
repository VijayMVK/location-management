import { Component, DestroyRef, Injector, inject, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxChange, MatCheckbox } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ICity } from 'app/shared/models/city.model';
import {
    TRANSIT_LOCATION_AIRPORT,
    TRANSIT_LOCATION_SEAPORT,
    TRANSIT_LOCATION_TRAIN_STATION,
    TRANSIT_LOCATION_TOLL_MOTORWAY,
    TRANSIT_LOCATION_SHOPPING_MALL,
    TRANSIT_LOCATION_DOWNTOWN,
    TRANSIT_LOCATION_FAIR_EXHIBITION,
    TRANSIT_LOCATION_NON_TOLL_MOTORWAY,
    TRANSIT_LOCATION_BORDER,
    TRANSIT_LOCATION_OTHER,
    TRANSIT_LOCATION_DIGITAL,
    TRANSIT_LOCATION_CRUISE_FERRY,
    TRANSIT_LOCATION_HIGH_STREET_HOTEL,
    TRANSIT_LOCATION_TYPES_FOR_CITIES_MULTISELECT,
    TRANSIT_LOCATION_TYPES_FOR_CITIES_SINGLE_SELECT,
    TRANSIT_LOCATION_TYPES_WITH_IATA,
    TRANSIT_LOCATION_TYPE_OPTIONS
} from 'app/shared/constants/transit-location-type-options.constants';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ITerminal } from 'app/shared/models/terminal.model';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { TransitLocationFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { ICountry } from 'app/shared/models/country.model';
import { AlertService } from 'app/core/services/alert.service';
import { take } from 'rxjs/operators';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { TransitLocationsFormService } from '../../services/transit-locations-form.service';
import { TransitLocationsService } from '../../services/transit-locations.service';
import { HelperService } from 'app/core/services/helper.service';
import { INgSelectSearch } from 'app/core/features/configuration/transit-locations/models/ng-select-search.model';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ShowFieldForDescriptionEditPipe } from 'app/core/features/configuration/transit-locations/pipes/show-field-for-description-edit.pipe';
import { TransitLocationsEditDescriptionDialogComponent } from './transit-locations-edit-description-dialog/transit-locations-edit-description-dialog.component';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { TRANSIT_LOCATIONS_FORM_FIELDS } from 'app/core/features/configuration/transit-locations/constants/transit-locations-form-field.constants';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton, MatIconButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { NgClass, TitleCasePipe } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { NgSelectComponent, NgHeaderTemplateDirective, NgOptionTemplateDirective, NgMultiLabelTemplateDirective } from '@ng-select/ng-select';
import { MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/core';
import { MatSelect } from '@angular/material/select';
import { EditInputComponent } from '../edit-input/edit-input.component';
import { HasCellErrorPipe } from '../../../../../../shared/pipes/has-cell-error.pipe';
import { GetFieldErrorPipe } from 'app/shared/pipes/get-field-error.pipe';
import { IsFieldDisabledTransit } from 'app/core/features/configuration/transit-locations/pipes/field-disabled-transit.pipe';

@Component({
    selector: 'jhi-transit-locations-add-edit',
    templateUrl: './transit-locations-add-edit.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatTooltip, MatButton, FaIconComponent, JhiAlertComponent, FormsModule, NgClass, MatIcon, MatFormField, MatInput, ReactiveFormsModule, NgSelectComponent, NgHeaderTemplateDirective, MatCheckbox, NgOptionTemplateDirective, NgMultiLabelTemplateDirective, MatAutocompleteTrigger, MatAutocomplete, MatOption, MatIconButton, MatSuffix, MatSelect, EditInputComponent, TitleCasePipe, HasCellErrorPipe, ShowFieldForDescriptionEditPipe, GetFieldErrorPipe, IsFieldDisabledTransit]
})
export class TransitLocationsAddEditComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    transitLocationsFormService = inject(TransitLocationsFormService);
    transitLocationsService = inject(TransitLocationsService);
    configurationFormService = inject(ConfigurationFormService);
    alertService = inject(AlertService);
    activatedRoute = inject(ActivatedRoute);
    helperService = inject(HelperService);
    private readonly formBuilder = inject(UntypedFormBuilder);
    dialog = inject(MatDialog);
    private readonly injector = inject(Injector);
    router = inject(Router);
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    private readonly lockUtilsService = inject(LockUtilsService);

    private readonly destroyRef = inject(DestroyRef);

    fields: TransitLocationFormField[];
    transitLocationDescription: string;
    transitLocationId: number;
    requestData: ITransitLocation = { cities: [] };
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    formErrors: IRowError[] = [];
    transitLocationTypeOptions = TRANSIT_LOCATION_TYPE_OPTIONS;
    countries: ICountry[];
    cities: ICity[];
    discardDialogWidth = '500px';
    editDescriptionDialogWidth = '500px';
    terminalNameMultipleInput: string;
    numberOfTotalCities: number;
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    descriptionDialogDisplayedOnce: boolean;

    ngOnInit() {
        this.fields = _cloneDeep(TRANSIT_LOCATIONS_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.transitLocationId = data.id;
                this.lockUtilsService.listenToLockExtension(this.transitLocationId, RESOURCE_TYPE.TRANSIT_LOCATION);
                this.getTransitLocationDetails();
            } else {
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.setDescriptionEditability();
                this.listenToFormChanges();
                this.listenToDescriptionChanges();
                this.transitLocationDescription = 'New Transit Location';
            }
        });
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };
        });
    }

    listenToDescriptionChanges(): void {
        this.addEditForm.get('description').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.disableName();
        });
    }

    private disableName(): void {
        if (!ShowFieldForDescriptionEditPipe.prototype.transform(this.fields.find(f => f.field === 'name'), this.requestData, this.addEditForm)) {
            this.addEditForm.get('name').disable();
        }
    }

    isTransitLocationExistent(): boolean {
        return !!this.transitLocationId;
    }

    getTransitLocationDetails(): void {
        this.transitLocationsService.getTransitLocationDetails(this.transitLocationId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (TRANSIT_LOCATION_TYPES_FOR_CITIES_MULTISELECT.map(type => type.name).includes(resp.type.name)) {
                this.changeFieldType('cities', 'multiselect');
            }

            this.requestData = this.transitLocationsFormService.mapTransitLocationToForm(resp);
            this.transitLocationsFormService.updateName(this.requestData);
            this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
            this.transitLocationDescription = `Edit Transit Location: ${this.requestData.description}`;
            this.disableName();
            this.setDescriptionEditability();
            this.listenToFormChanges();
            this.listenToDescriptionChanges();
            this.disableEntityExistentFields();
            this.addEditForm.markAllAsTouched();
        });
    }

    private setDescriptionEditability(): void {
        const descriptionCtrl = this.addEditForm?.controls?.['description'];
        if (!descriptionCtrl) {
            return;
        }
        const isSupervisor = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
        if (isSupervisor) {
            descriptionCtrl.enable();
        } else {
            descriptionCtrl.disable();
        }
    }

    disableEntityExistentFields(): void {
        const fieldsDisabledOnExistentEntity = this.fields.filter(f => f.disabledIfEntityExistent);
        for (const f of fieldsDisabledOnExistentEntity) {
            this.addEditForm.controls[f.field].disable();
        }
    }

    getAddButtonTooltip(field: TransitLocationFormField): string {
        if (!this.transitLocationId) {
            return 'Make sure to save the transit location first.';
        } else if (!this[field.multipleInputName]) {
            return `Field ${field.label} cannot be empty.`;
        }
    }

    onAutocompleteSearch(field: TransitLocationFormField, event: any): void {
        if (!field.onSearch) {
            return;
        }
        this[field.onSearch](event);
    }

    onCountrySearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event.target.value
        };

        this.transitLocationsService
            .getCountries(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['code', 'name']);
            });
    }

    onCitySearch(event: FocusEvent | KeyboardEvent | string | INgSelectSearch): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: this.getEventByFieldType(event),
            countryId: this.requestData.country.id
        };

        this.transitLocationsService
            .getCities(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.cities = this.helperService.addLabelToElements(resp.body['content'], ['name']);
                this.cities = this.helperService.sortByLabel(this.cities);
            });
    }

    // TO DO: Refactor this so that all 4 cases are covered but the event has only 1 datatype
    getEventByFieldType(event: FocusEvent | KeyboardEvent | string | INgSelectSearch): string {
        const cityField = this.fields.find(f => f.field === 'cities');

        switch(cityField.inputType) {
            case 'multiselect':
                return event ? event['term'] : '';
            case 'autocomplete':
                return event['target'] ? event['target'].value : '';
            default:
                return '';
        }
    }


    onFieldChange(field: TransitLocationFormField, event: any): void {
        if (!field.onChange) {
            return;
        }
        this[field.onChange](event);
    }

    onTransitLocationTypeChange(): void {
        const transitLocationType = this.requestData.type;
        const citiesField = this.fields.find(f => f.field === 'cities');
        if (
            (citiesField.inputType === 'multiselect' &&
                TRANSIT_LOCATION_TYPES_FOR_CITIES_SINGLE_SELECT.map(type => type.name).includes(transitLocationType.name)) ||
            (citiesField.inputType === 'autocomplete' &&
                TRANSIT_LOCATION_TYPES_FOR_CITIES_MULTISELECT.map(type => type.name).includes(transitLocationType.name))
        ) {
            this.clearField(citiesField);
        }
        if (transitLocationType.name === TRANSIT_LOCATION_OTHER.name) {
            this.changeFieldType('cities', 'multiselect');
        } else {
            this.changeFieldType('cities', 'autocomplete');
        }

        this.updateDescription();
    }

    changeFieldType(field: string, fieldType: string): void {
        this.fields.find(f => f.field === field).inputType = fieldType;
    }

    onCountryChange(): void {
        this.enableOrDisableField('cities', 'enable');
        this.updateDescription();
    }

    private enableOrDisableField(field: string, method: string) {
        this.addEditForm.controls[field][method]();
    }

    onCityChange(event: any): void {
        this.updateDescription();
    }

    updateDescription(): void {
        if (!ShowFieldForDescriptionEditPipe.prototype.transform(this.fields.find(f => f.field === 'name'), this.requestData, this.addEditForm)) {
            return;
        }
        if (!this.requestData?.type?.name) {
            return;
        }
        const transitLocationType = this.requestData.type;
        const descriptionCtrl = this.addEditForm.controls['description'];

        const name = this.requestData.name || '';
        const country = this.requestData?.country?.code ? this.requestData.country.code : '';
        let cities;
        if (TRANSIT_LOCATION_TYPES_FOR_CITIES_MULTISELECT.map(type => type.name).includes(transitLocationType.name)) {
            if (!!this.requestData.cities && !!this.requestData.cities.length) {
                cities = this.requestData.cities[0].label;
            }
        } else if (!!this.requestData.cities && !!this.requestData.cities['label']) {
            cities = this.requestData.cities['label'];
        } else if (!!this.requestData.cities && !!this.requestData.cities.length) {
            cities = this.requestData.cities[0].name;
        } else {
            cities = '';
        }

        let description;

        switch (transitLocationType.name) {
            case TRANSIT_LOCATION_AIRPORT.name:
                description = `${name} ${country}`;
                break;
            case TRANSIT_LOCATION_SEAPORT.name:
                description = `${name} Seaport ${country}`;
                break;
            case TRANSIT_LOCATION_TRAIN_STATION.name:
                description = `${name}, ${cities} Train Station ${country}`;
                break;
            case TRANSIT_LOCATION_TOLL_MOTORWAY.name:
                 description = `${name}, ${cities} Toll Motorway ${country}`;
                 break;
            case TRANSIT_LOCATION_SHOPPING_MALL.name:
                 description = `${name}, ${cities} Shopping Mall ${country}`;
                 break;
            case TRANSIT_LOCATION_DOWNTOWN.name:
                 description = `${name}, ${cities} Downtown ${country}`;
                 break;
            case TRANSIT_LOCATION_FAIR_EXHIBITION.name:
                 description = `${name}, ${cities} Fair/Exhibition ${country}`;
                 break;
            case TRANSIT_LOCATION_NON_TOLL_MOTORWAY.name:
                 description = `${name}, ${cities} Non Toll Motorway ${country}`;
                 break;
            case TRANSIT_LOCATION_BORDER.name:
                 description = `${name}, ${cities} Border ${country}`;
                 break;
            case TRANSIT_LOCATION_OTHER.name:
                description = `${name} ${country}`;
                break;
            case TRANSIT_LOCATION_DIGITAL.name:
                description = `${name}, ${cities} Digital ${country}`;
                break;
            case TRANSIT_LOCATION_CRUISE_FERRY.name:
                 description = `${name}, ${cities} Cruise / Ferry ${country}`;
                 break;
            case TRANSIT_LOCATION_HIGH_STREET_HOTEL.name:
                 description = `${name}, ${cities} High Street / Hotel ${country}`;
                 break;
            default:
                description =`${name} ${country}`;
                break;
        }

        descriptionCtrl.setValue(description);
        descriptionCtrl.markAsTouched();
        this.requestData.description = description;
    }

    clearDescription(): void {
        if (!ShowFieldForDescriptionEditPipe.prototype.transform(this.fields.find(f => f.field === 'name'), this.requestData, this.addEditForm)) {
            return;
        }
        this.addEditForm.controls['description'].reset();
    }

    onFieldFocus(field: TransitLocationFormField): void {
        if (field.field !== 'description' || !!this.descriptionDialogDisplayedOnce || !ShowFieldForDescriptionEditPipe.prototype.transform(this.fields.find(f => f.field === 'name'), this.requestData, this.addEditForm)) {
            return;
        }

        this.dialog.open(TransitLocationsEditDescriptionDialogComponent, {
            width: this.editDescriptionDialogWidth,
            autoFocus: false,
            restoreFocus: true,
            disableClose: true,
            injector: this.injector
        });
        this.descriptionDialogDisplayedOnce = true;
    }

    onFieldBlur(field: any, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (this.shouldReturnOnBlur(event)) {
            return;
        }
    
        this.handleTextInputBlur(field);
    
        if (field.onBlur) {
            this.invokeCustomOnBlur(field, event, fieldValue, index);
        }
    
        const control = this.getControl(field, index, col);
        const inputType = col ? col.inputType : field.inputType;
    
        this.handleInputValue(control, inputType, event);
    }
    
    shouldReturnOnBlur(event: any): boolean {
        return event?.relatedTarget?.nodeName === 'MAT-OPTION';
    }
    
    handleTextInputBlur(field: any): void {
        if (field.inputType === 'text') {
            const formValue = this.addEditForm.controls[field.formControlName].value;
            this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
        }
    }
    
    invokeCustomOnBlur(field: any, event: any, fieldValue?: any, index?: number): void {
        this[field.onBlur](field, event, fieldValue, index);
    }
    
    getControl(field: any, index?: number, col?: any): UntypedFormControl {
        let control: UntypedFormControl;
        if (index === undefined || Number.isNaN(index)) {
            control = field.formControl;
        } else {
            control = field.formControl.controls[index];
            if (field.table && col) {
                control = control['controls'][col.field];
            }
        }
        return control;
    }
    
    handleInputValue(control: UntypedFormControl, inputType: string, event: any): void {
        if (inputType === 'text' && event?.target?.value === '') {
            control.setValue(null);
        } else if (inputType === 'number') {
            this.handleNumberInputValue(control, event);
        }
    }
    
    handleNumberInputValue(control: UntypedFormControl, event: any): void {
        if (Number(control.value) < 0) {
            control.setValue(Math.abs(control.value));
        }
    
        if (!Number.isNaN(Number.parseInt(event?.target?.value, 10))) {
            if (event?.target?.value === '') {
                control.setValue(null);
            }
        }
    }

    private onAutocompleteBlur(field: TransitLocationFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }

    onNameBlur(field: TransitLocationFormField, event, fieldValue: any) {
        this.updateDescription();
    }

    onFieldSelectAll(field: TransitLocationFormField, event: MatCheckboxChange): void {
        this.addEditForm.controls[field.field].reset();

        if (!field.onSelectAll) {
            return;
        }
        this[field.onSelectAll](event);
    }

    selectAllCities(event: MatCheckboxChange) {
        const citiesField: TransitLocationFormField = this.fields.find(f => f.field === 'cities');

        if (event.checked) {
            const params = { countryId: this.requestData.country.id };
            this.transitLocationsService.getAllCitiesByCountry(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                const citiesCtrl: AbstractControl = citiesField.formControl;
                citiesCtrl.setValue(resp.body);
                this.numberOfTotalCities = resp.body.length;
            });
        } else {
            this.clearField(citiesField);
        }
    }

    allOptionsSelected(field: TransitLocationFormField): boolean {
        if (!field.allOptionsSelected) {
            return;
        }
        return this[field.allOptionsSelected]();
    }

    allCitiesAreSelected(): boolean {
        const citiesFormControl = this.addEditForm.controls['cities'];
        if (!citiesFormControl.value) {
            return false;
        }
        const numberOfSelectedCities = citiesFormControl.value.length;
        return numberOfSelectedCities === this.numberOfTotalCities;
    }

    isOptionSelected(field: TransitLocationFormField, item: any): boolean {
        if (!field.isOptionSelected) {
            return;
        }
        return this[field.isOptionSelected](item);
    }

    isCitySelected(item: any): boolean {
        return this.requestData?.cities?.map(c => c.id).includes(item.id);
    }

    save(): void {
        if (this.isTransitLocationExistent()) {
            this.updateExistingTransitLocation();
        } else {
            this.saveNewTransitLocation();
        }
    }

    updateExistingTransitLocation(): void {
        const mappedRequestData = this.mapFormToTransitLocation(this.requestData);
        this.transitLocationsService.saveExistingTransitLocation(this.transitLocationId, mappedRequestData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.transitLocationDescription = `Edit Transit Location: ${this.requestData.description}`;
                this.onSuccess();
            },
            error: err => {
                if (err.status === 400) {
                    if (!!err.error && !!err.error.errors && !!Object.keys(err.error.errors).length) {
                        const errorKey = Object.keys(err.error.errors)[0];
                        const errorMessage = err.error.errors[errorKey];
                        this.onError(errorMessage);
                    } else {
                        this.onError();
                    }
                } else {
                    this.onError();
                }
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    saveNewTransitLocation(): void {
        const mappedRequestData = this.mapFormToTransitLocation(this.requestData);
        this.transitLocationsService.saveNewTransitLocation(mappedRequestData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: resp => {
                this.disableEntityExistentFields();
                this.onSuccess();
                this.requestData = resp.body;
                this.addEditForm.controls['iata'].setValue(this.requestData.iata);
                this.updateDescription();
                this.transitLocationId = resp.body.id;
                this.transitLocationDescription = `Edit Transit Location: ${this.requestData.description}`;
            },
            error: err => {
                this.onError();
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    mapFormToTransitLocation(requestData: any): ITransitLocation {
        const mappedData = { ...requestData };
        if (!ShowFieldForDescriptionEditPipe.prototype.transform(this.fields.find(f => f.field === 'name'), this.requestData, this.addEditForm)) {
            mappedData.userUpdated = true;
        }
        if (
            TRANSIT_LOCATION_TYPES_FOR_CITIES_SINGLE_SELECT.map(type => type.name).includes(requestData.type.name) &&
            !this.isTransitLocationExistent()
        ) {
            mappedData.cities = [];
            mappedData.cities.push(requestData.cities);
        }
        return mappedData;
    }

    onSuccess(): void {
        const successMessage = `Transit location ${this.requestData.description} was successfully ${
            this.isTransitLocationExistent() ? 'updated!' : 'created!'
        }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(specificErrorMessage?: string): void {
        const defaultErrorMessage = this.isTransitLocationExistent()
            ? `Transit location ${this.requestData.description} was not updated!`
            : 'Transit location was not created!';
        this.alertService.error(specificErrorMessage || defaultErrorMessage, null, null);
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/transit-locations']);
    }

    fieldHasValue(field: TransitLocationFormField): boolean {
        return field?.formControl?.value;
    }

    clearField(field: TransitLocationFormField, event?: any): void {
        const citiesField = this.fields.find(f => f.field === 'cities');

        if (event && event?.target?.value === '') {
            return;
        }

        if (field.field === 'type') {
            this.clearDescription();
            this.clearField(citiesField);
        }

        if (field.field === 'country') {
            this.clearDescription();
            this.clearField(citiesField);
            this.enableOrDisableField('cities', 'disable');
        }

        this.helperService.resetField(field, this.addEditForm);
    }

    addInput(field: TransitLocationFormField): void {
        this.pushToFormArray(field);
    }

    pushToFormArray(field: TransitLocationFormField): void {
        if (!field.onPushToFormArray) {
            return;
        }

        this[field.onPushToFormArray]();
    }

    private onTerminalNamePushToFormArray() {
        this.transitLocationsService.getNextTerminalCode(this.transitLocationId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const name = this.terminalNameMultipleInput;
            const newTerminal: ITerminal = {
                code: resp.toString(),
                name,
                airport: {
                    ...this.requestData
                }
            };

            if (TRANSIT_LOCATION_TYPES_WITH_IATA.map(type => type.name).includes(this.requestData.type.name)) {
                newTerminal.description = `${this.requestData.iata || 'N/A'} - ${newTerminal.name}`;
            } else {
                newTerminal.description = newTerminal.name;
            }

            this.createNewTerminal(newTerminal);
        });
    }

    createNewTerminal(newTerminal: ITerminal): void {
        this.transitLocationsService.createNewTerminal(newTerminal).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: resp => {
                newTerminal = resp.body;
                const formArray = this.addEditForm.controls['terminals'] as UntypedFormArray;
                formArray.push(new UntypedFormControl({ value: newTerminal, disabled: true }));
                delete this.terminalNameMultipleInput;
                this.onNewTerminalSuccess(newTerminal);
            },
            error: err => {
                if (err.status === 400) {
                    if (!!err.error && !!err.error.errors && !!Object.keys(err.error.errors).length) {
                        const errorKey = Object.keys(err.error.errors)[0];
                        const errorMessage = err.error.errors[errorKey];
                        this.onTerminalError(errorMessage);
                    } else {
                        this.onTerminalError();
                    }
                } else {
                    this.onTerminalError();
                }
            }
        });
    }

    onNewTerminalSuccess(newTerminal: ITerminal): void {
        const successMessage = `Terminal ${newTerminal.name} was successfully added!`;
        this.alertService.success(successMessage, null, null);
    }

    onTerminalError(specificErrorMessage?: string): void {
        const defaultErrorMessage = 'Terminal was not added!';
        this.alertService.error(specificErrorMessage || defaultErrorMessage, null, null);
    }

    onExistingTerminalSuccess(existingTerminal: ITerminal): void {
        const successMessage = `Terminal ${existingTerminal.name} was successfully updated!`;
        this.alertService.success(successMessage, null, null);
    }

    updateExistingTerminal(newValue: string, control: UntypedFormControl): void {
        let existingTerminal = control.value;
        const nameParts: string[] = newValue.split(' - ');
        const extractedName = nameParts.at(-1)?.trim();

        existingTerminal = {
            ...existingTerminal,
            name: extractedName,
            airport: {
                ...this.requestData
            }
        };

        if (TRANSIT_LOCATION_TYPES_WITH_IATA.map(type => type.name).includes(this.requestData.type.name)) {
            existingTerminal.description = `${this.requestData.iata || 'N/A'} - ${extractedName}`;
        } else {
            existingTerminal.description = extractedName;
        }

        this.transitLocationsService.updateExistingTerminal(existingTerminal.id, existingTerminal).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: resp => {
                control.setValue(resp.body);
                this.onExistingTerminalSuccess(resp.body);
            },
            error: err => {
                if (err.status === 400) {
                    if (!!err.error && !!err.error.errors && !!Object.keys(err.error.errors).length) {
                        const errorKey = Object.keys(err.error.errors)[0];
                        const errorMessage = err.error.errors[errorKey];
                        this.onTerminalError(errorMessage);
                    } else {
                        this.onTerminalError();
                    }
                } else {
                    this.onTerminalError();
                }
            }
        });
    }
}















