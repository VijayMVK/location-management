import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxDataQuaterValidationComponent } from './pax-data-quarter-validation.component';
import { PaxOverviewService } from '../../../../../services/pax-overview.service';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IPaxData, IPaxQuarterIndicator } from 'app/shared/models/pax-configuration-selection.model';
import { EventEmitter, NO_ERRORS_SCHEMA } from '@angular/core';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { TableModule } from 'primeng/table';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatCardModule } from '@angular/material/card';
import { SelectButtonModule } from 'primeng/selectbutton';
import { of } from 'rxjs';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('PaxDataQuaterValidationComponent', () => {
    let component: PaxDataQuaterValidationComponent;
    let fixture: ComponentFixture<PaxDataQuaterValidationComponent>;
    let paxOverviewService: jest.Mocked<PaxOverviewService>;
    let paxPermissionsService: jest.Mocked<PaxPermissionsService>;
    const paxOverviewServiceMock = {
        getPaxUploadIndicators: jest.fn()
    };
    beforeEach(async () => {

        const paxPermissionsServiceMock = {
            getMostPermissiveRoleAvailable: jest.fn()
        };
        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [PaxDataQuaterValidationComponent, ReactiveFormsModule, TableModule, NoopAnimationsModule, MatCardModule, SelectButtonModule],
            providers: [
                { provide: PaxOverviewService, useValue: paxOverviewServiceMock },
                { provide: PaxPermissionsService, useValue: paxPermissionsServiceMock },
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxDataQuaterValidationComponent);
        component = fixture.componentInstance;
        paxPermissionsService = TestBed.inject(PaxPermissionsService) as jest.Mocked<PaxPermissionsService>;
        component.formGroup = new FormGroup({});
        component.data = {
            configuration: { id: 1 } as IPaxOverviewSelection,
            paxDataType: { value: 'mockType' } as IPaxData,
            dataGranularity: { value: 'mockGranularity' } as IPaxData
        };
        component.indicatorUpdated = new EventEmitter<IPaxQuarterIndicator[]>();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize and fetch data on ngOnInit', () => {
        paxPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.PAX_SUPERVISOR,
            label: 'Pax Supervisor'
        });
        jest.spyOn(component, 'getPaxUploadIndicators').mockImplementation();
        component.ngOnInit();
        expect(paxPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
        expect(component.getPaxUploadIndicators).toHaveBeenCalled();
        expect(component.paxIndicators).toEqual([]);
        expect(component.isPaxSupervisor).toBe(true);
    });

    it('should handle indicator changes correctly', () => {
        const mockPeriod = { month: 1 } as IPaxQuarterIndicator;
        const mockCompany = { company: { id: 1 } } as IPaxQuarterIndicator;
        component.paxIndicators = [mockPeriod];
        const emitSpy = jest.spyOn(component.indicatorUpdated, 'emit');
        component.onIndicatorChange(mockPeriod, mockCompany);
        expect(component.updatedIndicators.length).toBe(1);
        expect(emitSpy).toHaveBeenCalledWith(component.updatedIndicators);
    });

    it('should call getPaxUploadIndicators and map data correctly', () => {
        const mockIndicators: IPaxQuarterIndicator[] = [
            {
                month: 1,
                year: 2024,
                company: { id: 1 },
                indicator: false,
                indicators: [],
                period: '',
                tooltip: '',
                indicatorType: ''
            },
            {
                month: 2,
                year: 2024,
                company: { id: 2 },
                indicator: true,
                indicators: [],
                period: '',
                tooltip: '',
                indicatorType: ''
            }
        ];
        component.formGroup = new FormGroup({
            selectedCompanies: new FormControl([{ id: 1 }, { id: 2 }])
        });
        component.data = {
            configuration: { id: 1 } as any,
            paxDataType: {
                value: 'mockType',
                label: '',
                id: ''
            },
            dataGranularity: {
                value: 'mockGranularity',
                label: '',
                id: ''
            }
        };
        component.isPaxSupervisor = false;
        const getPaxUploadIndicatorsSpy = paxOverviewServiceMock.getPaxUploadIndicators.mockReturnValue(of(mockIndicators));
        component.getPaxUploadIndicators();
        expect(getPaxUploadIndicatorsSpy).toHaveBeenCalledWith({
            type: 'mockType',
            companyIds: [1, 2]
        });
        expect(component.paxIndicators.length).toBe(2);
        expect(component.paxIndicators[0].period).toBe('January');
        expect(component.paxIndicators[1].tooltip).toBeDefined();
        expect(component.companies.length).toBe(2);
        expect(component.periods.length).toBe(2);
    });
})

