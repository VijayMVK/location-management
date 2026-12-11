import {ComponentFixture, TestBed} from "@angular/core/testing";
import {
  CompanyManagementOverviewLocationsDialogComponent
} from "./company-management-overview-locations-dialog.component";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {
  ICompanyManagementLocationsDialogData
} from "app/core/features/company-management/models/company-management-location-dialog-data.model";
import {HelperService} from "app/core/services/helper.service";
import { IsHyperLinkColumnPipe } from "app/core/features/company-management/pipes/is-hyper-link-column.pipe";
import { StatusPipe } from "app/shared/pipes/status.pipe";
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

describe('CompanyManagementOverviewTableComponent', () => {
    let component: CompanyManagementOverviewLocationsDialogComponent;
    let fixture: ComponentFixture<CompanyManagementOverviewLocationsDialogComponent>;
    let helperService: HelperService;

    const dialogRefMock = {
        close: jest.fn()
    };

    const DATA: ICompanyManagementLocationsDialogData = {
        company: {
            id: 1,
        },
        locations: [
            {
                cluster: {code: 'CL1', name: 'Cluster1'},
                division: {code: 'DV1', name: 'Division1'},
                country: {code: 'C1', name: 'Country1'}
            },
            {
                cluster: {code: 'CL2', name: 'Cluster2'},
                division: {code: 'DV2', name: 'Division2'},
                country: {code: 'C2', name: 'Country2'}
            }
        ],
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CompanyManagementOverviewLocationsDialogComponent, IsHyperLinkColumnPipe, StatusPipe, FontAwesomeModule],
            providers: [
                { provide: MatDialogRef, useValue: dialogRefMock },
                { provide: MAT_DIALOG_DATA, useValue: DATA}
            ],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CompanyManagementOverviewLocationsDialogComponent);
        component = fixture.componentInstance;
        helperService = TestBed.inject(HelperService);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should run onInit()', () => {
        component.ngOnInit();

        expect(component.tableColumns.length).toEqual(6);
        expect(component.company.id).toEqual(1);
    });

    it('should detect changes on afterViewChecked', () => {
        const detectChangesSpy = jest.spyOn(helperService, 'detectChanges');

        fixture.detectChanges();

        expect(detectChangesSpy).toHaveBeenCalled();
    });

    it('should map response to table rows', () => {
        component.ngOnInit();

        for (const row of component.tableRows) {
            expect(row.cluster.label).toEqual(`${row.cluster.code} - ${row.cluster.name}`);
            expect(row.division.label).toEqual(`${row.division.code} - ${row.division.name}`);
            expect(row.country.label).toEqual(`${row.country.code} - ${row.country.name}`);
        };
    });

    it('should close after routing', () => {
        const closeSpy = jest.spyOn(component, 'close');

        component.routeToViewPage({id: 1});

        expect(closeSpy).toHaveBeenCalled();
    });
});
