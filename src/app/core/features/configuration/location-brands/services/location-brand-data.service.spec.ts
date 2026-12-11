import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { LocationBrandDataService } from './location-brand-data.service';
import { ILocationBrandTableData } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';

describe('LocationBrandDataService', () => {
    let service: LocationBrandDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationBrandDataService]
        });
        service = TestBed.inject(LocationBrandDataService);
    });

    it('should set and retrieve currentSearch', async () => {
        const searchValue = 'Brand X';
        const currentSearchPromise = firstValueFrom(service.getCurrentSearch());
        service.setCurrentSearch(searchValue);
        await expect(currentSearchPromise).resolves.toBe(searchValue);
    });

    it('should set and retrieve tableData', async () => {
        const tableData: ILocationBrandTableData = { exportParams: { sort: ['locationBrand,asc'] }, gridHasRows: true };
        const tableDataPromise = firstValueFrom(service.getTableData());
        service.setTableData(tableData);
        await expect(tableDataPromise).resolves.toEqual(tableData);
    });

    it('should set and retrieve tableRowsRefresh with success message', async () => {
        const successMessage = 'Location brands refreshed';
        const tableRowsRefreshPromise = firstValueFrom(service.getTableRowsRefresh());
        service.setTableRowsRefresh(successMessage);
        await expect(tableRowsRefreshPromise).resolves.toBe(successMessage);
    });

    it('should set and retrieve tableRowsRefresh with undefined payload', async () => {
        const tableRowsRefreshPromise = firstValueFrom(service.getTableRowsRefresh());
        service.setTableRowsRefresh();
        await expect(tableRowsRefreshPromise).resolves.toBeUndefined();
    });
});

