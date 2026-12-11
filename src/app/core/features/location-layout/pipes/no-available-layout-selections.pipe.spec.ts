import { TestBed } from '@angular/core/testing';
import { ILocationLayoutGeneralInfo } from 'app/core/features/location-layout/models/location-layout-general-info.model';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { NoAvailableLayoutSelectionsPipe } from 'app/core/features/location-layout/pipes/no-available-layout-selections.pipe';

describe('NoAvailableLayoutSelectionsPipe', () => {
    let pipe: NoAvailableLayoutSelectionsPipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [...LAYOUT_PIPES_TEST_PROVIDERS]
        });
        pipe = TestBed.inject(NoAvailableLayoutSelectionsPipe);
    });

    it('should return true when all rows are disabled', () => {
        const rows: ILocationLayoutGeneralInfo[] = [{}];
        expect(pipe.transform(rows)).toBe(true);
    });

    it('should return false when at least one row is selectable', () => {
        const rows: ILocationLayoutGeneralInfo[] = [{ locationLayoutId: 1 }];
        expect(pipe.transform(rows)).toBe(false);
    });
});
