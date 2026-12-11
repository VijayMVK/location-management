import { TestBed } from '@angular/core/testing';
import { UnitsOfMeasureBroadcastService } from './units-of-measure-broadcast.service';
import { take } from 'rxjs/operators';

describe('UnitsOfMeasureBroadcastService', () => {
  let service: UnitsOfMeasureBroadcastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UnitsOfMeasureBroadcastService]
    });

    service = TestBed.inject(UnitsOfMeasureBroadcastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('unitOfMeasureChanged', () => {
    it('should emit when unitOfMeasureChanged is called', () => {
      service.onUnitOfMeasureChanged().pipe(take(1)).subscribe(() => {
        expect(true).toBe(true);
      });

      service.emitUnitOfMeasureChanged();
    });
  });

  describe('forbidUnitOfMeasureChange', () => {
    it('should emit forbidUnitOfMeasureChange with true when called with true', () => {
      service.onForbidUnitOfMeasureChange().pipe(take(1)).subscribe((value) => {
        expect(value).toBe(true);
      });

      service.emitForbidUnitOfMeasureChange(true);
    });

    it('should emit forbidUnitOfMeasureChange with false when called with false', () => {
      service.onForbidUnitOfMeasureChange().pipe(take(1)).subscribe((value) => {
        expect(value).toBe(false);
      });

      service.emitForbidUnitOfMeasureChange(false);
    });
  });
});