import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ActivatedRoute } from "@angular/router";
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { SelectionService } from 'app/shared/services/selection.service';
import { of } from "rxjs";
import { OperationsDataService } from "../services/operations-data.service";
import { OperationsService } from "../services/operations.service";
import { OperationsConfigurationComponent } from "./operations-configuration.component";

describe('Operations Configuration', () => {

    let component: OperationsConfigurationComponent;
    let fixture: ComponentFixture<OperationsConfigurationComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [OperationsConfigurationComponent, FontAwesomeModule],
            providers: [
              provideHttpClient(),
              provideHttpClientTesting(),
              SelectionService,
              OperationsDataService,
              OperationsService,
              { provide: ActivatedRoute, useValue: { params: of({}) } }
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(OperationsConfigurationComponent);
        component = fixture.componentInstance;

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSearch, faTrashAlt);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

});
