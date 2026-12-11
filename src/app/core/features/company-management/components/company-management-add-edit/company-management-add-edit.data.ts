import { BINARY_OPTIONS } from 'app/shared/constants/binary-options.constants';
import { IRegion } from 'app/shared/models/region.model'
import { IDivision } from 'app/shared/models/division.model';
import { IRadio } from 'app/core/features/company-management/models/radio.model';
import { ICluster } from 'app/shared/models/cluster.model';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { IOptionGroup } from 'app/shared/models/option-group.model';
import { COMPANY_TYPES } from 'app/shared/constants/company-management-form.constants';
import { CompanyManagementAddEditService } from '../../services/company-management-add-edit.service';
import { Subject } from 'rxjs';
import { ILocationDataSubject } from 'app/shared/models/data-subject.model';
import { HelperService } from 'app/core/services/helper.service';
import { ILookup } from 'app/shared/models/lookup.model';

export interface ICompanyManagementAddEditData {
    groups?: string[];
    companyTypes?: string[];
    countries?: IOptionGroup[];
    regions?: IRegion[];
    subregions?: IRegion[];
    businessUnits?: ILookup[];
    divisions?: IDivision[];
    clusters?: ICluster[];
    generalCurrencies?: IOptionGroup[];
    companyStatuses?: ILookup[];
    reportingActiveStatuses?: ILookup[];
    yesNoRadioOptions?: IRadio[];
    reportingCurrencies?: IOptionGroup[];
}

export class CompanyManagementFormData implements ICompanyManagementAddEditData {
    constructor(
        public companyManagementAddEditService: CompanyManagementAddEditService,
        public helperService: HelperService,
        private readonly dataSubject$: Subject<ILocationDataSubject>,
        public groups?: string[],
        public companyTypes?: string[],
        public countries?: IOptionGroup[],
        public regions?: IRegion[],
        public subregions?: IRegion[],
        public businessUnits?: ILookup[],
        public divisions?: IDivision[],
        public clusters?: ICluster[],
        public generalCurrencies?: IOptionGroup[],
        public companyStatuses?: ILookup[],
        public reportingActiveStatuses?: ILookup[],
        public reportingCurrencies?: IOptionGroup[],
        public yesNoRadioOptions?: IRadio[],
        public autocompleteOptions?: any[]
    ) {
        this.companyTypes = Object.assign([], this.getDropdownValuesFromConstant(COMPANY_TYPES));
        this.groups = [];
        this.countries = [];
        this.regions = [];
        this.subregions = [];
        this.businessUnits = [];
        this.divisions = [];
        this.clusters = [];
        this.generalCurrencies = [];
        this.companyStatuses = [];
        this.reportingActiveStatuses = [];
        this.yesNoRadioOptions = BINARY_OPTIONS;
        this.reportingCurrencies = [];
    }

    loadInitialData(requestData: ICompanyDetails): void {
        this.loadGroups();
        this.loadCountries();
        if (requestData?.country?.id) {
            this.loadRegions(requestData.country.id, true);
            if (requestData?.region?.id) {
                this.loadSubregions(requestData.country.id, requestData.region.id, requestData.subregion, true);
            }
            if (requestData?.subregion?.code) {
                this.loadBusinessUnits(requestData.subregion.code, requestData.businessUnit);
            }
        }

        this.loadDivisions();
        this.loadClusters();
        this.loadCurrencies();
    }

    loadCountries(): void {
        this.companyManagementAddEditService.getCountries().subscribe(resp => {
            const countries = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
            this.countries = this.helperService.createGroupsWithOptions(countries, 'code');
        });
    }

    loadRegions(countryId: number, ignoreReset: boolean): void {
        this.companyManagementAddEditService.getRegions(countryId).subscribe({
            next: (resp) => {
                this.regions = this.helperService.addLabelToElements(resp.body.regions, ['code', 'name'], 'shortName');
                if (this.regions.length === 1) {
                    this.dataSubject$.next({ field: 'region', value: this.regions[0], ignoreReset });
                }
            },
            error: (error) => {
                this.helperService.triggerSnackBar(error.error.message, 5, 'dismissable');
                this.regions = [];
            }
        });
    }    

    loadSubregions(countryId: number, regionId: number, subregion: IRegion, ignoreReset: boolean): void {
        this.companyManagementAddEditService.getSubregions(countryId, regionId).subscribe({
            next: (resp) => {
                this.subregions = this.helperService.addLabelToElements(resp.body.subregions, ['code', 'name'], 'shortName');
                if (this.subregions.length === 1) {
                    this.dataSubject$.next({ field: 'subregion', value: this.subregions[0], initial: true, ignoreReset });
                }
                if (subregion?.id) {
                    this.dataSubject$.next({ field: 'subregion', value: subregion, initial: false, ignoreReset });
                }
            },
            error: (error) => {
                this.helperService.triggerSnackBar(error.error.message, 5, 'dismissable');
                this.subregions = [];
            }
        });
    }
    
    loadBusinessUnits(subregionCode: string, businessUnit?: ILookup): void {
        this.companyManagementAddEditService.getBusinessUnits(subregionCode).subscribe({
            next: (resp) => {
                this.businessUnits = this.helperService.addLabelToElements(resp, ['code', 'name']);
                if (this.businessUnits?.length === 1) {
                    this.dataSubject$.next({ field: 'businessUnit', value: this.businessUnits[0], initial: true });
                }
                if (businessUnit?.id) {
                    this.dataSubject$.next({ field: 'businessUnit', value: businessUnit, initial: false });
                }
            },
            error: (error) => {
                this.helperService.triggerSnackBar(error.error.message, 5, 'dismissable');
                this.businessUnits = [];
            }
        });
    }

    loadDivisions(): void {
        this.companyManagementAddEditService.getDivisions().subscribe(resp => {
            this.divisions = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
        });
    }

    loadClusters(): void {
        this.companyManagementAddEditService.getClusters().subscribe(resp => {
            this.clusters = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
        });
    }

    loadCurrencies(): void {
        this.companyManagementAddEditService.getCurrencies().subscribe(resp => {
            const generalCurrencies = this.helperService.addLabelAndSortByCode(resp, ['code', 'description']);
            this.generalCurrencies = this.helperService.createGroupsWithOptions(generalCurrencies, 'code');
        });
    }

    loadCompanyStatuses(query?: string): void {
        this.companyManagementAddEditService.getCompanyStatuses().subscribe(resp => {
            this.companyStatuses = this.helperService.addLabelToElements(resp, ['code']);
            this.autocompleteOptions = this.companyStatuses?.filter(option =>
                option?.label?.toLowerCase()?.includes(query?.toLowerCase())
            );
        });
    }

    loadReportingActiveStatuses(query?: string): void {
        this.companyManagementAddEditService.getReportingActiveStatuses().subscribe(resp => {
            this.reportingActiveStatuses = this.helperService.addLabelToElements(resp, ['code']);
            this.autocompleteOptions = this.reportingActiveStatuses?.filter(option =>
                option?.label?.toLowerCase()?.includes(query?.toLowerCase())
            );
        });
    }

    loadGroups(): void {
        this.companyManagementAddEditService.getGroups().subscribe(resp => {
            this.groups = [...resp.body].sort((a, b) => a.localeCompare(b));
        });
    }

    private getDropdownValuesFromConstant(constant: any): string[] {
        return Object.keys(constant)
            .map(key => constant[key])
            .sort((a, b) => a.localeCompare(b));
    }
}