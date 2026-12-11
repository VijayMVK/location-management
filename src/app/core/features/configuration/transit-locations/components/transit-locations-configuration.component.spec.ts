import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SelectionService } from 'app/shared/services/selection.service';
import { TransitLocationsConfigurationComponent } from "./transit-locations-configuration.component";
import { TransitLocationsDataService } from "../services/transit-locations-data.service";
import { TransitLocationsService } from "../services/transit-locations.service";
import { TransitLocationsFormService } from "../services/transit-locations-form.service";
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute } from "@angular/router";
import { of } from "rxjs";
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';

describe('Transit Locations Configuration', () => {
    let component: TransitLocationsConfigurationComponent;
    let fixture: ComponentFixture<TransitLocationsConfigurationComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TransitLocationsConfigurationComponent, FontAwesomeModule],
            providers: [
                { provide: ActivatedRoute, useValue: { params: of({}) } },
                SelectionService,
                TransitLocationsDataService,
                TransitLocationsService,
                TransitLocationsFormService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(TransitLocationsConfigurationComponent);
        component = fixture.componentInstance;

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSearch, faTrashAlt);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
