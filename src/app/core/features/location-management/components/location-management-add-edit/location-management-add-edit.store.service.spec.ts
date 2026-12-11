import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { LocationManagementAddEditStoreService } from './location-management-add-edit.store.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { LocationManagementPermissionsService } from '../../services/location-management-permissions.service';
import { LocationManagementMandatoryService } from '../../services/location-management-mandatory.service';

describe('LocationManagementAddEditStoreService', () => {
	let service: LocationManagementAddEditStoreService;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [
				provideHttpClient(),
				{
					provide: LocationManagementPermissionsService,
					useValue: {
						getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: null }),
					},
				},
				{
					provide: LocationManagementMandatoryService,
					useValue: {
						isFieldMandatory: jest.fn().mockReturnValue(false),
					},
				},
			],
		});
		service = TestBed.inject(LocationManagementAddEditStoreService);
	});

	it('should reset state to initial values', () => {
		service.setRequestData({ id: 123, globalName: 'Test' } as ILocationDetails);
		service.setProfile({ requiredFields: ['branch'] } as any);
		service.setLocationId(123);
		service.setIsLocationSupervisor(true);

		service.reset();

		expect(service.requestData()).toEqual({});
		expect(service.profile()).toBeUndefined();
		expect(service.locationId()).toBeUndefined();
		expect(service.isLocationSupervisor()).toBe(false);
	});

	describe('requestDataChanged$ observable', () => {
		it('should NOT emit when identical nested objects are set', (done) => {
			const initial: ILocationDetails = { 
				id: 1, 
				globalName: 'Test',
				country: { code: 'US', name: 'United States' }
			} as any;
			service.requestData.set(initial);

			let emitCount = 0;
			const subscription = service.requestDataChanged$.subscribe(() => {
				emitCount++;
			});

			// Update with identical structure but different references
			const identical: ILocationDetails = { 
				id: 1, 
				globalName: 'Test',
				country: { code: 'US', name: 'United States' }
			} as any;
			setTimeout(() => {
				emitCount = 0;
				service.updateRequestData(identical);

				setTimeout(() => {
					expect(emitCount).toBe(0);
					subscription.unsubscribe();
					done();
				}, 250);
			}, 250);
		});

		it('should emit when nested object values change', (done) => {
			const initial: ILocationDetails = { 
				country: { code: 'US', name: 'United States' }
			} as any;
			service.requestData.set(initial);

			let emitCount = 0;
			const subscription = service.requestDataChanged$.subscribe(() => {
				emitCount++;
			});

			setTimeout(() => {
				emitCount = 0;

				// Update with different nested values
				service.updateRequestData({ 
					country: { code: 'CA', name: 'Canada' }
				});

				setTimeout(() => {
					expect(emitCount).toBe(1);
					subscription.unsubscribe();
					done();
				}, 250);
			}, 250);
		});

		it('should emit when top-level primitive values change', (done) => {
			const initial: ILocationDetails = { id: 1, globalName: 'Test' } as any;
			service.requestData.set(initial);

			let emitCount = 0;
			const subscription = service.requestDataChanged$.subscribe(() => {
				emitCount++;
			});

			setTimeout(() => {
				emitCount = 0;
				service.updateRequestData({ globalName: 'Changed' });

				setTimeout(() => {
					expect(emitCount).toBe(1);
					subscription.unsubscribe();
					done();
				}, 250);
			}, 250);
		});

		it('should NOT emit when updating with same reference', (done) => {
			const initial: ILocationDetails = { id: 1, globalName: 'Test' } as any;
			service.requestData.set(initial);

			let emitCount = 0;
			const subscription = service.requestDataChanged$.subscribe(() => {
				emitCount++;
			});

			setTimeout(() => {
				emitCount = 0;
				service.updateRequestData({});

				setTimeout(() => {
					expect(emitCount).toBe(0);
					subscription.unsubscribe();
					done();
				}, 250);
			}, 250);
		});

		it('should handle deeply nested structures', (done) => {
			const initial: ILocationDetails = { 
				shopSize: {
					totalCommercialSpace: 100,
					totalContractualSpace: 200,
					totalSqm: 300
				}
			} as any;
			service.requestData.set(initial);

			let emitCount = 0;
			const subscription = service.requestDataChanged$.subscribe(() => {
				emitCount++;
			});

			setTimeout(() => {
				emitCount = 0;

				// Identical deeply nested structure
				service.updateRequestData({ 
					shopSize: {
						totalCommercialSpace: 100,
						totalContractualSpace: 200,
						totalSqm: 300
					}
				});

				setTimeout(() => {
					expect(emitCount).toBe(0);
					subscription.unsubscribe();
					done();
				}, 250);
			}, 250);
		});
	});
});
