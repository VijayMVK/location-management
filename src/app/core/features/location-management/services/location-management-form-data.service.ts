import { BehaviorSubject, Subject } from 'rxjs';

import { LocationManagementAddEditService } from './location-management-add-edit.service';
import { HelperService } from 'app/core/services/helper.service';
import { BINARY_OPTIONS, IS_24_HOURS_OPTIONS } from 'app/shared/constants/binary-options.constants';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ICategory } from 'app/shared/models/category.model';
import { IBrand } from 'app/shared/models/brand.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationDataSubject } from 'app/shared/models/data-subject.model';
import { IBranch } from 'app/shared/models/branch.model';
import { ICluster } from 'app/shared/models/cluster.model';
import { IDivision } from 'app/shared/models/division.model';
import { IBackOffice } from 'app/shared/models/back-office.model';
import { getValuesFromConstant } from 'app/shared/models/location-overview-filters.model';
import { IOptionGroup } from 'app/shared/models/option-group.model';
import { IAirport } from 'app/shared/models/airport.model';
import { ITerminal } from 'app/shared/models/terminal.model';
import { IOperation } from 'app/shared/models/operation.model';
import { DestroyRef, inject, Injectable } from '@angular/core';
import { distinctUntilChanged, map, switchMap, take } from 'rxjs/operators';
import { LocationManagementFieldsOptionsService } from './location-management-fields-options.service';
import { SHOP_COMPLETE_STATUS } from 'app/shared/constants/location-management-general.constants';
import { REPORTING_ACTIVE_STATUS } from 'app/shared/constants/reporting-active-status.constants';
import { ILookup } from 'app/shared/models/lookup.model';
import { formatConfiguredBrandDisplayLabel } from 'app/shared/utils/brand-region-display.util';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { IGlobalShopCodeParams } from 'app/shared/models/global-shop-code-params.model';
import { UntypedFormGroup } from '@angular/forms';
import { NOT_APPLICABLE_DROPDOWN_OPTION } from 'app/shared/constants/location-statuses.constants';
import { GENERAL_SHOP_TYPES, TAXATION_TYPE } from 'app/shared/constants/location-management-form.constants';

import { Page } from 'app/shared/models/page.model';
import {
    ISecurityZoneParams,
    ISchengenParams,
    IServiceFormatKitchenConceptParams,
    IFinancialShopTypeParams, IQueryParam,
    ILocationBrandParams,
    ICityParams,
    ITransitLocationParams,
    IOperationParams,
    IBusinessTypesLevel2Params,
    IHybridTypeParams
} from 'app/shared/models/location-management-response-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ICompanyForLocation } from 'app/shared/models/company-for-location.model';
import { LocationManagementFormService } from './location-management-form.service';
import { LOCATION_STATUS_FIELD } from '../costants/location-management-form-sections/location-schedule-section';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementFormDataService {
    locationManagementAddEditService = inject(LocationManagementAddEditService);
    private readonly helperService = inject(HelperService);
    private readonly locationManagementFieldsOptionsService = inject(LocationManagementFieldsOptionsService);
    private readonly locationManagementVisibilityService = inject(LocationManagementVisibilityService);


    private readonly locationManagementFormService = inject(LocationManagementFormService);
    private readonly destroyRef = inject(DestroyRef);

    companies?: IOptionGroup[];
    branches?: IBranch[] = [];
    cities?: IOptionGroup[] = [];
    regions?: IRegion[] = [];
    subregions?: IRegion[] = [];
    businessUnits?: ILookup[] = [];
    clusters?: ICluster[] = [];
    divisions?: IDivision[] = [];
    supplyChainRegions?: string[] = [];
    businessTypes?: string[] = [];
    businessTypesLevel2?: ILookup[] = [];
    countries?: IOptionGroup[] = [];
    backOffices?: IBackOffice[] = [];
    categories?: ICategory[] = [];
    salesTypes?: string[] = [];
    locationTypes?: string[] = [];
    channels?: ILookup[] = [];
    terminalPassengerTypes?: ILookup[] = [];
    shopTypes?: ILookup[] = [];
    locationBrands?: string[] = [];
    avoltaBrands?: ILookup[] = [];
    brands?: IBrand[];
    fbMultiBrands?: IBrand[];
    financialShopTypes?: string[] = [];
    shopGrades?: ILookup[] = [];
    hybridTypes?: ILookup[] = [];
    hudsonConcepts?: string[] = [];
    taxationTypes?: string[] = [];
    erpTypes?: string[] = [];
    localShopCodes?: string[] = [];
    posTechnologies?: string[] = [];
    generalCurrencies?: IOptionGroup[] = [];
    operations?: IOperation[] = [];
    airports?: IAirport[] = [];
    terminals?: ITerminal[] = [];
    locationStatuses?: ILookup[] = [];
    locationStatusReasons?: string[] = [];
    workingDays?: string[] = [];
    warehouseTypes?: ILookup[] = [];
    yesNoRadioOptions?: any[] = BINARY_OPTIONS;
    is24HoursRadioOptions?: any[] = IS_24_HOURS_OPTIONS;
    yesOnlyCheckbox?: any = BINARY_OPTIONS.find(option => option.label === 'Yes');
    autocompleteOptions?: any[] = [];
    shopCompleteStatuses?: string[] = Object.assign([], getValuesFromConstant(SHOP_COMPLETE_STATUS));
    reportingActiveStatuses?: string[] = REPORTING_ACTIVE_STATUS;
    securityZones?: ILookup[] = [];
    schengenOptions?: ILookup[] = [];
    serviceFormats?: ILookup[] = [];
    kitchenConcepts?: ILookup[] = [];
    avoltaFbBrands?: ILookup[] = [];
    fbMonoBrands?: Array<string | ILookup> = [];
    posTechTypes?: string[] = [];
    dataSubject$ = new Subject<ILocationDataSubject>();
    dataCompleteSubject = new Subject<string>();
    private _countryWhereCompanyIsPresent: ICountry[] = [];
    private readonly isLoadingCompaniesSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    isLoadingCompanies$ = this.isLoadingCompaniesSubject.asObservable();

    private readonly loadOperations$ = new Subject<IOperationParams>();

    constructor() {
        this.loadOperations$
            .pipe(
                distinctUntilChanged((prev, curr) => prev.countryId === curr.countryId && prev.query === curr.query),
                switchMap((params) =>
                    this.locationManagementAddEditService
                        .getOperations(params)
                        .pipe(map(resp => ({resp, params})))
                ),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe(payload => {
                this.operations = this.helperService.addLabelAndSortByCode(payload.resp.body, ['code', 'name']);
                this.dataSubject$.next({ field: 'operation', value: payload.params.query });
            });
    }

    public get countryWhereCompanyIsPresent() {
        return this._countryWhereCompanyIsPresent;
    }

    public get isLoadingCompanies(): boolean {
        return this.isLoadingCompaniesSubject?.value;
    }

    loadInitialData(reqData?: ILocationDetails): void {
        this.loadCompanies(reqData);
        this.loadCurrencies();
        this.loadCategories();


        if (reqData.country) {
            this.loadFieldsByCountry(reqData);
        }

        if (!!reqData.airport && !!reqData.airport.id) {
            this.loadFieldsByAirport(reqData);
        }

        if (reqData.branch) {
            this.loadFieldsByBranch(reqData);
        }

        if (reqData.locationType) {
            this.loadFieldsByLocationType(reqData);
        }

        if (reqData.salesType) {
            this.loadFieldsBySalesType(reqData);
        }

        if (reqData.channel) {
            this.loadChannels(reqData, '');
        }

        if (reqData.locationStatus) {
            this.loadLocationStatuses('');
        }

        if (reqData.shopType) {
            this.loadShopTypes(reqData, '');
        }

        if (reqData.financialShopType) {
            this.loadFinancialShopTypes(reqData, '');
        }

        if (typeof reqData.hybridFlag === 'boolean') {
            this.loadHybridTypes(reqData.hybridFlag, '');
        }

        if (reqData.businessType) {
            this.loadBusinessTypesLevel2(reqData.businessType, '');
        }
    }

    loadFieldsBySalesType(reqData: ILocationDetails): void {
        this.loadShopGrades(reqData, '');
    }

    loadFieldsByLocationType(reqData: ILocationDetails) {
        this.loadTerminalPassengerTypes(reqData, '');
        this.loadLocationBrands(reqData, '');
        if (this.locationManagementVisibilityService.isWarehouseTypeVisible(reqData)) {
            this.loadWarehouseTypes();
        }
    }

    loadFieldsByBranch(reqData: ILocationDetails) {
        if (!reqData?.company?.code || !reqData?.branch?.id) {
            return;
        }
        const backOfficeRequestParams = {
            companyCode: reqData.company.code,
            branchId: reqData.branch.id
        };
        this.loadBackOfficeByBranch(backOfficeRequestParams);
    }

    loadLocationTypes(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getLocationTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.locationTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadWarehouseTypes(): void {
        this.locationManagementFieldsOptionsService.getWarehouseTypes().subscribe(resp => {
            this.warehouseTypes = resp?.body?.map(warehouseType => ({ ...warehouseType, value: warehouseType?.code }));
        });
    }

    loadLocationStatuses(query: string): void {
        const params = {
            query
        };

        this.locationManagementFieldsOptionsService.getLocationStatuses(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.locationStatuses = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            this.dataSubject$.next({ field: LOCATION_STATUS_FIELD, value: query });
        });
    }

    loadSalesTypes(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const locationTypeValue: string = addEditForm.get('locationType')?.value;

        const params = {
            locationType: locationTypeValue,
            query
        };

        this.locationManagementFieldsOptionsService.getSalesTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.salesTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            const notApplicableOption: string = this.salesTypes.find(salesType => salesType === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'salesType', value: notApplicableOption });
            }

        });
    }

    loadChannels(requestData: ILocationDetails, query: string): void {
        const params = {
            locationType: requestData.locationType,
            query
        };

        this.locationManagementFieldsOptionsService.getChannels(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.channels = this.helperService.addLabelToElements(resp.body, ['shortCode', 'code', 'description']);
            this.dataSubject$.next({ field: 'channel', value: query });
        });
    }

    loadLocationBrands(requestData: ILocationDetails, query: string): void {
        const params = {
            locationType: requestData.locationType ?? '',
            businessType: requestData.businessType ?? '',
            query: query ?? ''
        };

        this.locationManagementFieldsOptionsService.getLocationBrands(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.locationBrands = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            this.dataSubject$.next({ field: 'locationBrand', value: query });
        });
    }

    loadShopTypes(requestData: ILocationDetails, query: string, preselectKitchen = false): void {
        const params = {
            locationType: requestData.locationType,
            query
        };

        this.locationManagementFieldsOptionsService.getShopTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.shopTypes = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            if (preselectKitchen) {
                const kitchenOption = this.shopTypes.find(
                    shopType => shopType.code === GENERAL_SHOP_TYPES.KITCHEN || shopType.label === GENERAL_SHOP_TYPES.KITCHEN
                );
                if (kitchenOption) {
                    this.dataSubject$.next({ field: 'shopType', value: kitchenOption });
                    return;
                }
            }
            this.dataSubject$.next({ field: 'shopType', value: query });
        });
    }

    loadTaxationTypes(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const salesTypeValue: string = addEditForm.get('salesType')?.value;
        const businessTypeValue: string = addEditForm.get('businessType')?.value;
        const hybridFlagValue: string = addEditForm.get('hybridFlag')?.value;

        const params = {
            salesType: salesTypeValue,
            businessType: businessTypeValue,
            hybridFlag: hybridFlagValue,
            query
        };

        this.locationManagementFieldsOptionsService.getTaxationTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.taxationTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            const dutyPaidOption: string = this.taxationTypes.find(taxationType => taxationType === TAXATION_TYPE.DUTY_PAID);
            if (!!preselect && !!dutyPaidOption) {
                this.dataSubject$.next({ field: 'taxationType', value: dutyPaidOption });
            } else {
                this.dataSubject$.next({ field: 'taxationType', value: query ? [] : query });
            }
            if (salesTypeValue === NOT_APPLICABLE_DROPDOWN_OPTION) {
                const notApplicableOption: string = this.taxationTypes.find(taxationType => taxationType?.toLocaleLowerCase() === NOT_APPLICABLE_DROPDOWN_OPTION?.toLocaleLowerCase());
                if (notApplicableOption) {
                    this.dataSubject$.next({ field: 'taxationType', value: notApplicableOption });
                }
            }
        });
    }

    loadHybridTypes(flag: boolean, query: string): void {
        const params: IHybridTypeParams = {
            hybridFlag: flag,
            query
        };
        this.locationManagementFieldsOptionsService.getHybridTypes(params).subscribe(resp => {
            this.hybridTypes = this.helperService.addLabelToElements(resp.body, ['code']);
            this.dataSubject$.next({ field: 'hybridType', value: query });
        });
    }

    loadShopGrades(requestData: ILocationDetails, query: string, preselect?: boolean): void {
        const params = {
            locationType: requestData.locationType ?? '',
            salesType: requestData.salesType ?? '',
            query: query ?? ''
        };

        this.locationManagementFieldsOptionsService.getShopGrades(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.shopGrades = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            const notApplicableOption: ILookup = this.shopGrades.find(shopGrade => shopGrade.code === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'shopGrade', value: notApplicableOption });
            } else {
                this.dataSubject$.next({ field: 'shopGrade', value: query });
            }
        });
    }

    loadTerminalPassengerTypes(requestData: ILocationDetails, query: string): void {
        const params = {
            locationType: requestData.locationType,
            query
        };
        this.locationManagementFieldsOptionsService.getTerminalPassengerTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.terminalPassengerTypes = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            this.dataSubject$.next({ field: 'terminalPassengerType', value: query });
        });
    }

    loadSecurityZones(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const terminalPassengerTypeValue: ILookup = addEditForm.get('terminalPassengerType')?.value;
        const params: ISecurityZoneParams = {
            passengerType: terminalPassengerTypeValue.code,
            query
        };
        this.locationManagementFieldsOptionsService.getSecurityZones(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.securityZones = this.helperService.addLabelToElements(resp.body, ['code']);
            const notApplicableOption: ILookup = this.securityZones.find(securityZone => securityZone.code === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'securityZone', value: notApplicableOption });
            } else {
                this.dataSubject$.next({ field: 'securityZone', value: query });
            }
        });
    }

    loadSchengenOptions(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const regionValue: IRegion = addEditForm.get('region')?.value;
        const params: ISchengenParams = {
            region: `${regionValue.code} - ${regionValue.name}`,
            query
        };

        this.locationManagementFieldsOptionsService.getSchengenOptions(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.schengenOptions = this.helperService.addLabelToElements(resp.body, ['code']);
            const notApplicableOption: ILookup = this.schengenOptions.find(schengenOption => schengenOption.code === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'schengen', value: notApplicableOption });
            }
        });
    }

    loadSupplyChainRegions(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getSupplyChainRegions(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.supplyChainRegions = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadBusinessTypes(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getBusinessTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.businessTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadBusinessTypesLevel2(businessTypeValue: string, query: string, preselectValue?: string): void {
        const params: IBusinessTypesLevel2Params = {
            businessType: businessTypeValue,
            query
        };
        this.locationManagementFieldsOptionsService.getBusinessTypesLevel2(params).subscribe(resp => {
            this.businessTypesLevel2 = this.helperService.addLabelToElements(resp.body, ['code']);
            if (preselectValue) {
                const preselectedOption: ILookup = this.businessTypesLevel2.find(option =>
                    option.code === preselectValue || option.label === preselectValue
                );
                if (preselectedOption) {
                    this.dataSubject$.next({ field: 'businessTypeLvl2', value: preselectedOption });
                } else {
            this.dataSubject$.next({ field: 'businessTypeLvl2', value: query });
                }
            } else {
                this.dataSubject$.next({ field: 'businessTypeLvl2', value: query });
            }
        });
    }

    loadServiceFormats(addEditForm: UntypedFormGroup, query: string, showTooltip?: boolean): void {
        const shopTypeValue: IRegion = addEditForm.get('shopType')?.value;
        const params: IServiceFormatKitchenConceptParams = {
            shopType: shopTypeValue.code,
            query
        };
        this.locationManagementFieldsOptionsService.getServiceFormats(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.serviceFormats = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            if (showTooltip) {
                this.dataCompleteSubject.next('serviceFormat');
            }
        });
    }

    loadKitchenConcepts(addEditForm: UntypedFormGroup, query: string, showTooltip?: boolean): void {
        const shopTypeValue: IRegion = addEditForm.get('shopType')?.value;
        const params: IServiceFormatKitchenConceptParams = {
            shopType: shopTypeValue.code,
            query
        };
        this.locationManagementFieldsOptionsService.getKitchenConcepts(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.kitchenConcepts = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            if (showTooltip) {
                this.dataCompleteSubject.next('kitchenConcept');
            }
        });
    }

    loadPosTechnologies(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getPosTechnologies(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.posTechnologies = this.helperService.addLabelToElements(resp.body, ['code']);
        });
    }

    loadPosTechTypes(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getPosTechTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.posTechTypes = this.helperService.addLabelToElements(resp.body, ['code']);
        });
    }

    loadHudsonConcepts(query: string): void {
        const params = {
            query
        };

        this.locationManagementFieldsOptionsService.getHudsonConcepts(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.hudsonConcepts = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadFinancialShopTypes(requestData: ILocationDetails, query: string): void {
        const channelValue = requestData?.channel;

        const params: IFinancialShopTypeParams = {
            query
        };

        if (channelValue?.['code']) {
            params.channel = channelValue?.['code'];
        } else if (channelValue) {
            params.channel = channelValue;
        }

        this.locationManagementFieldsOptionsService.getFinancialShopTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.financialShopTypes = this.helperService.addLabelToElements(resp.body, ['shortCode', 'code']);
            this.dataSubject$.next({ field: 'financialShopType', value: query });
        });
    }

    loadAvoltaBrands(query: string): void {
        const params: IQueryParam = {
            query
        };

        this.locationManagementFieldsOptionsService.getAvoltaBrands(params).subscribe(resp => {
            this.avoltaBrands = (this.labelConfiguredBrands(Array.from(resp.body)) as ILookup[])
                .sort((option1: ILookup, option2: ILookup) => (option1?.label || '').localeCompare(option2?.label || ''));
        });
    }

    loadErpTypes(query: string): void {
        const params = {
            query
        };

        this.locationManagementFieldsOptionsService.getErpTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.erpTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadAvoltaFbBrands(addEditForm: UntypedFormGroup, query: string): void {
        const locationBrand: string = addEditForm.get('locationBrand')?.value;
        const params: ILocationBrandParams = {
            locationBrand: locationBrand?.split('&')?.join(''),
            query
        };

        this.locationManagementFieldsOptionsService.getAvoltaFbBrands(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.avoltaFbBrands = (this.labelConfiguredBrands(Array.from(resp.body)) as ILookup[])
                .sort((option1: ILookup, option2: ILookup) => (option1?.label || '').localeCompare(option2?.label || ''));
        });
    }

    loadFbMonoBrands(addEditForm: UntypedFormGroup, query: string): void {
        const locationBrand: string = addEditForm.get('locationBrand')?.value;
        const params: ILocationBrandParams = {
            locationBrand: locationBrand?.split('&')?.join(''),
            query
        };

        this.locationManagementFieldsOptionsService.getFbMonoBrands(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.fbMonoBrands = this.labelConfiguredBrands(resp.body || [], ['code']);
        });
    }

    loadCountries(req: any): void {
        this.locationManagementAddEditService
            .getCountries(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                const countries = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                this.countries = this.helperService.createGroupsWithOptions(countries, 'code');
            });
    }

    loadAfterSave(reqData?: ILocationDetails): void {
        const companyCode = reqData.company?.code;
        if (!reqData.country) {
            return;
        }
        const cityParams: ICityParams = {
            countryId: reqData.country.id,
            ...(reqData.id ? { locationId: reqData.id } : {})
        };

        this.loadLocalShopCodeByCompany({ companyCode });
        this.loadCitiesByCountry(cityParams);
    }

    loadCompanies(reqData?: ILocationDetails): void {
        this.companies = [];
        this.isLoadingCompaniesSubject.next(true);
        this.locationManagementAddEditService
            .getCompanies()
            .pipe(take(1))
            .subscribe({
                next: (resp: any) => {
                    const companies = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                    this.companies = this.helperService.createGroupsWithOptions(companies, 'code');
                    this.dataSubject$.next({ field: 'company' });
                    this.isLoadingCompaniesSubject.next(false);
                },
                error: () => {
                    this.isLoadingCompaniesSubject.next(false);
                }
            });
    }

    loadBrands(query: string): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query
        };
        this.locationManagementAddEditService
            .getBrands(params)
            .pipe(take(1))
            .subscribe((resp: Page<IBrand>) => {
                this.brands = this.labelConfiguredBrandObjects(resp.content);
            });
    }

    loadFbMultiBrands(addEditForm: UntypedFormGroup, query: string): void {
        const locationBrandValue: string = addEditForm.get('locationBrand')?.value;
        const params = {
            locationBrand: locationBrandValue?.split('&')?.join(''),
            page: 0,
            size: ITEMS_PER_PAGE,
            query
        };
        this.locationManagementFieldsOptionsService
            .getFbBrands(params)
            .pipe(take(1))
            .subscribe((resp: Page<IBrand>) => {
                this.fbMultiBrands = this.labelConfiguredBrandObjects(resp.content);
            });
    }

    loadAllBrands(): void {
        this.locationManagementAddEditService
            .getAllBrandIds()
            .pipe(take(1))
            .subscribe(resp => {
                this.dataSubject$.next({ field: 'multiBrand', value: resp });
                this.dataSubject$.next({ field: 'totalBrands', value: resp.length });
            });
    }

    loadAllFbBrands(): void {
        this.locationManagementFieldsOptionsService
            .getAllFbBrandIds()
            .pipe(take(1))
            .subscribe(resp => {
                this.dataSubject$.next({ field: 'fbMultiBrand', value: resp });
                this.dataSubject$.next({ field: 'totalFbBrands', value: resp.length });
            });
    }

    getExternalMultiBrandsById(multiBrandIds: number[]) {
        this.locationManagementAddEditService
            .getBrandsByIds(multiBrandIds)
            .pipe(take(1))
            .subscribe(resp => {
                this.brands = this.labelConfiguredBrandObjects(resp.body.brands);
                this.dataSubject$.next({ field: 'totalBrands', value: resp.body.totalNumberOfBrands });
            });
    }


    getExternalFbMultiBrandsById(FbMultiBrandIds: number[]) {
        this.locationManagementFieldsOptionsService
            .getFbBrandsByIds(FbMultiBrandIds)
            .pipe(take(1))
            .subscribe(resp => {
                this.fbMultiBrands = this.labelConfiguredBrandObjects(resp.body.externalFbMultiBrands);
                this.dataSubject$.next({ field: 'totalFbBrands', value: resp.body.totalNumberOfBrands });
            });
    }

    loadCurrencies(): void {
        this.locationManagementAddEditService
            .getCurrencies()
            .pipe(take(1))
            .subscribe((resp: any) => {
                const currencies = this.helperService.addLabelAndSortByCode(resp, ['code', 'description']);

                this.generalCurrencies = this.helperService.createGroupsWithOptions(currencies, 'code');
            });
    }

    loadCategories(): void {
        this.locationManagementAddEditService
            .getCategories()
            .pipe(take(1))
            .subscribe((resp: ICategory[]) => {
                const categories = this.helperService.addLabelAndSortByCode(resp, ['code', 'description']);
                this.categories = categories;
            });
    }

    loadNewGlobalShopCode(params: IGlobalShopCodeParams) {
        this.locationManagementAddEditService
            .getNewGlobalShopCode(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.dataSubject$.next({ field: 'globalCode', value: resp.body.code || null });
                this.dataSubject$.next({ field: 'misCode', value: resp.body.misCode || null });
                this.dataSubject$.next({ field: 'codeSmall', value: resp.body.codeSmall || null });
            });
    }

    loadFieldsByCompany(value: ICompanyForLocation): void {
        const reqCode = { companyCode: value.code };
        const reqId = { companyId: value.id };
        this.loadRegionByCompany(value);
        this.loadBusinessUnitByCompany(value);
        this.loadClusterByCompany(reqId);
        this.loadDivisionByCompany(reqCode);
        this.loadCountryByCompany(reqCode);
        this.loadLocalShopCodeByCompany(reqCode);
    }

    private loadRegionByCompany(company: ICompanyForLocation): void {
        if (!company.regionId && company['region']) {
            this.emitRegion(company['region']);
        } else {
            this.locationManagementFormService.getRegionById(company.regionId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (resp) => {
                this.emitRegion(resp);
            }
        });
        }

        if (!company.subregionId && company['subregion']) {
            this.emitSubregion(company['subregion']);
        } else {
            this.locationManagementFormService.getSubRegionById(company.subregionId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                next: (resp) => {
                    this.emitSubregion(resp);
                }
            });
        }
    }

    private emitSubregion(subregion: IRegion): void {
        subregion.label = this.helperService.setLabelOnEntity(subregion, ['code', 'name'], 'shortName');
        this.subregions = [subregion];
        this.dataSubject$.next({ field: 'subregion-company', value: subregion });
    }

    private emitRegion(region: IRegion): void {
        region.label = this.helperService.setLabelOnEntity(region, ['code', 'name'], 'shortName');
        this.regions = [region];
        this.dataSubject$.next({ field: 'region-company', value: region });
    }

    private loadBusinessUnitByCompany(company: ICompanyForLocation): void {
        if (!company.businessUnitId && company['businessUnit']) {
            this.emitBusinessUnit(company['businessUnit']);
        } else {
            this.locationManagementFormService.getBusinessUnitById(company.businessUnitId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                next: (resp) => {
                    this.emitBusinessUnit(resp);
                }
            });
        }
    }

    private emitBusinessUnit(businessUnit: ILookup) {
        businessUnit.label = this.helperService.setLabelOnEntity(businessUnit, ['code', 'name']);
        this.businessUnits = [businessUnit];
        this.dataSubject$.next({ field: 'businessUnit-company', value: businessUnit });
    }

    private loadClusterByCompany(req: any): void {
        this.locationManagementAddEditService
            .getCluster(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.clusters = this.helperService.addLabelToElements([resp.body], ['code', 'name']);
                this.dataSubject$.next({ field: 'cluster-company', value: this.clusters[0] || null });
            });
    }

    private loadDivisionByCompany(req: any): void {
        this.locationManagementAddEditService
            .getDivision(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.divisions = this.helperService.addLabelToElements([resp.body], ['code', 'name']);
                this.dataSubject$.next({ field: 'division-company', value: this.divisions[0] || null });
            });
    }

    private loadCountryByCompany(req: any): void {
        this.locationManagementAddEditService
            .getCountryCompany(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                resp.body = this.helperService.addLabelToElements(resp.body, ['code', 'name']);
                this._countryWhereCompanyIsPresent = resp.body || [];
                this.dataSubject$.next({ field: 'country-company', value: this._countryWhereCompanyIsPresent[0] || null });
            });
    }

    private loadLocalShopCodeByCompany(req: any): void {
        this.locationManagementAddEditService
            .getLocalShopCodes(req)
            .pipe(take(1))
            .subscribe(resp => {
                this.localShopCodes = resp.body;
            });
    }

    loadFieldsByAirport(reqData: ILocationDetails): void {
        this.loadTerminalsByAirport(reqData);
    }

    loadFieldsByCountry(reqData: ILocationDetails, initial?: boolean): void {
        if (reqData.company && reqData.country) {
            const branchRequestParams = {
                companyCode: reqData.company.code,
                countryId: reqData.country.id,
                ...(reqData.id ? { locationId: reqData.id } : {})
            };
            this.loadBranchesByCountry(branchRequestParams);
        }


        const cityParams: ICityParams = {
            countryId: reqData.country.id,
            ...(reqData.id ? { locationId: reqData.id } : {})
        };

        this.loadCitiesByCountry(cityParams);
    }

    private loadBranchesByCountry(req: any): void {
        this.locationManagementAddEditService
            .getBranchesCompany(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.branches = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                this.dataSubject$.next({ field: 'branch', value: this.branches[0] || null });
                this.backOffices = [];
            });
    }

    private loadBackOfficeByBranch(req: any, initial?: boolean): void {
        this.locationManagementAddEditService
            .getBackOffices(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.backOffices = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                this.dataSubject$.next({ field: 'backOffice' });
            });
    }

    loadCitiesByCountry(params: ICityParams) {
        this.locationManagementAddEditService
            .getCities(params)
            .pipe(take(1))
            .subscribe(resp => {
                let cities = this.helperService.addLabelToElements(resp, ['name']);
                cities = this.helperService.sortByLabel(cities);
                this.cities = this.helperService.createGroupsWithOptions(cities, 'label');
                this.dataSubject$.next({ field: 'city', value: '' });
            });
    }

    loadOperations(params: IOperationParams) {
        this.loadOperations$.next(params);
    }

    loadAirportsByCountryAndOperation(params: ITransitLocationParams): void {
        this.locationManagementAddEditService
            .getAirports(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.airports = this.helperService.addLabelToElements(resp.body, ['iata', 'name']);
                this.dataSubject$.next({ field: 'airport', value: params.query });
            });
    }

    loadTerminalsByAirport(reqData: ILocationDetails): void {
        const airportId = reqData.airport.id;
        this.locationManagementAddEditService
            .getTerminals(airportId)
            .pipe(take(1))
            .subscribe(resp => {
                this.terminals = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
                this.dataSubject$.next({ field: 'terminal', value: '' });
            });
    }

    loadStatusChangeReasons(reqData: ILocationDetails, query: string): void {
        let fromStatus: string;
        let toStatus: string;

        if (this.locationManagementVisibilityService.noTransitionPerformed(reqData)) {
            fromStatus = this.helperService.getCode(reqData.latestLocationStatusFromHistory);
            toStatus = this.helperService.getCode(reqData.lastLocationStatus);
        } else {
            fromStatus = this.helperService.getCode(reqData.lastLocationStatus);
            toStatus = this.helperService.getCode(reqData.locationStatus);
        }

        const params = {
            fromStatus,
            toStatus,
            query
        };
        this.locationManagementAddEditService
            .getLocationStatusReasonByLocationStatus(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.locationStatusReasons = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            });
    }

    getOptions(field: LocationAddEditFormField) {
        return field.hasBEFiltering ? this[field.options] : this.autocompleteOptions;
    }

    private labelConfiguredBrands(
        brands: Array<string | ILookup> = [],
        fallbackProperties: string[] = ['code', 'description'],
    ): Array<string | ILookup> {
        const items = Array.from(brands || []);
        const objectBrands = items.filter((brand): brand is ILookup => typeof brand !== 'string');
        const labeledObjects = objectBrands.length
            ? this.helperService.addLabelToElements(objectBrands, fallbackProperties)
            : [];
        let objectIndex = 0;

        return items.map(brand => {
            if (typeof brand === 'string') {
                return brand;
            }

            const labeledBrand = labeledObjects[objectIndex++];
            if (!labeledBrand?.brandRegion) {
                return labeledBrand;
            }

            return {
                ...labeledBrand,
                label: formatConfiguredBrandDisplayLabel(labeledBrand, labeledBrand.label),
            };
        });
    }

    private labelConfiguredBrandObjects(
        brands: IBrand[] = [],
        fallbackProperties: string[] = ['code', 'description'],
    ): IBrand[] {
        return this.helperService
            .addLabelAndSortByCode(brands || [], fallbackProperties)
            .map((brand: IBrand) => {
                if (!brand?.brandRegion) {
                    return brand;
                }

                return {
                    ...brand,
                    label: formatConfiguredBrandDisplayLabel(brand, brand.label),
                };
            });
    }
}
