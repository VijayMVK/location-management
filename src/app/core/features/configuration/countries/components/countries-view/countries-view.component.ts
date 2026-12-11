import { Component, DestroyRef, inject, OnInit} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CountryFormField } from 'app/shared/models/form-field.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { COUNTRIES_FORM_FIELDS } from 'app/core/features/configuration/countries/constants/countries-form-fields.constants';
import { CountriesService } from '../../services/countries.service';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'jhi-countries-view',
    templateUrl: './countries-view.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, MatTooltip, MatIcon]
})
export class CountriesViewComponent implements OnInit {
    countriesService = inject(CountriesService);
    activatedRoute = inject(ActivatedRoute);
    router = inject(Router);

    private readonly destroyRef = inject(DestroyRef);

    fields: CountryFormField[];
    requestData: IManagementCountry;
    countryDescription: string;
    countryId: number;

    ngOnInit() {
        this.fields = _cloneDeep(COUNTRIES_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.countryId = data.id;
                this.getCountryDetails();
            }
        });
    }

    getCountryDetails(): void {
        this.countriesService
            .getCountryDetails(this.countryId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestData = resp.body;
                this.countryDescription = `View Country: ${this.requestData.name}`;
            });
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/countries']);
    }
}















