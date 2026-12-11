import { EnrichmentFormValue, EnrichmentLookupDTOs, toEnrichmentFormValue, toEnrichmentStepResult } from './enrichment-step-result.model';

const emptyLookups: EnrichmentLookupDTOs = {
	currencies: [],
	avoltaRetailBrands: [],
	avoltaFbBrands: [],
	externalRetailMonobrands: [],
	externalFbMonobrands: [],
	externalRetailMultibrands: [],
	externalFbMultibrands: [],
	serviceFormats: [],
	kitchenConcepts: [],
};

function createFormValue(overrides: Partial<EnrichmentFormValue> = {}): EnrichmentFormValue {
	return {
		localSellingCurrency: null,
		numberOfPosDeployed: null,
		totalContractualSpace: null,
		contractCode: null,
		contractDescription: null,
		landlordCode: null,
		landlordDescription: null,
		posTechnology: null,
		posTechnologyType: null,
		is24HoursValue: 'No',
		locationWorkingDays: [],
		gpsLatitude: null,
		gpsLongitude: null,
		locationBrand: null,
		avoltaRetailBrand: null,
		avoltaFbBrand: null,
		externalRetailMonobrand: null,
		externalFbMonobrand: null,
		externalRetailMultibrands: null,
		externalFbMultibrands: null,
		serviceFormat: null,
		kitchenConcept: null,
		isMainShopWalkthrough: false,
		operationsGrouping: null,
		...overrides,
	};
}

describe('enrichment step result brand mapping', () => {
	it('keeps displayBrand and brandRegion on configured brand selections', () => {
		const result = toEnrichmentStepResult(
			createFormValue({
				avoltaRetailBrand: 'BR-1',
				avoltaFbBrand: 'BR-2',
				externalFbMonobrand: 'BR-3',
			}),
			{
				...emptyLookups,
				avoltaRetailBrands: [
					{ id: 1, code: 'BR-1', displayBrand: 'Pop-up', brandRegion: 'Germany' },
				],
				avoltaFbBrands: [{ id: 2, code: 'BR-2', displayBrand: 'Boutique', brandRegion: 'Global' }],
				externalFbMonobrands: [
					{ id: 3, code: 'BR-3', displayBrand: 'Duty Free Express', brandRegion: 'Switzerland' },
				],
			},
		);

		expect(result.avoltaRetailBrand).toEqual({
			id: 1,
			code: 'BR-1',
			displayBrand: 'Pop-up',
			brandRegion: 'Germany',
		});
		expect(result.avoltaFbBrand).toEqual({
			id: 2,
			code: 'BR-2',
			displayBrand: 'Boutique',
			brandRegion: 'Global',
		});
		expect(result.externalFbMonobrand).toEqual({
			id: 3,
			code: 'BR-3',
			displayBrand: 'Duty Free Express',
			brandRegion: 'Switzerland',
		});
	});

	it('omits displayBrand and brandRegion when the selected brand does not provide them', () => {
		const result = toEnrichmentStepResult(createFormValue({ avoltaRetailBrand: 'BR-1' }), {
			...emptyLookups,
			avoltaRetailBrands: [{ id: 1, code: 'BR-1' }],
		});

		expect(result.avoltaRetailBrand).toEqual({ id: 1, code: 'BR-1' });
		expect(result.avoltaFbBrand).toBeNull();
		expect(result.externalFbMonobrand).toBeNull();
	});

	it('maps selected multibrands and restores their codes', () => {
		const result = toEnrichmentStepResult(
			createFormValue({
				externalRetailMultibrands: ['RB-2'],
				externalFbMultibrands: ['Acafe'],
			}),
			{
				...emptyLookups,
				externalRetailMultibrands: [
					{ id: 10, code: 'RB-1', description: 'Retail 1' },
					{ id: 11, code: 'RB-2', description: 'Retail 2' },
				],
				externalFbMultibrands: [
					{ id: 20, code: 'Acafe', brandRegion: 'Global' },
					{ id: 21, code: 'Aperol', brandRegion: 'Global' },
				],
			},
		);

		expect(result.externalRetailMultibrands).toEqual([
			{ id: 11, code: 'RB-2', description: 'Retail 2' },
		]);
		expect(result.externalFbMultibrands).toEqual([
			{ id: 20, code: 'Acafe', brandRegion: 'Global' },
		]);
		expect(toEnrichmentFormValue(result).externalRetailMultibrands).toEqual(['RB-2']);
		expect(toEnrichmentFormValue(result).externalFbMultibrands).toEqual(['Acafe']);
	});

	it('restores missing multibrand collections as null', () => {
		const result = toEnrichmentStepResult(createFormValue(), emptyLookups);

		expect(result.externalRetailMultibrands).toBeNull();
		expect(result.externalFbMultibrands).toBeNull();
		expect(toEnrichmentFormValue(result).externalRetailMultibrands).toBeNull();
		expect(toEnrichmentFormValue(result).externalFbMultibrands).toBeNull();
	});

	it('preserves saved WSRL values and restores nullish enrichment flags', () => {
		const result = toEnrichmentStepResult(createFormValue(), emptyLookups, {
			...toEnrichmentStepResult(createFormValue(), emptyLookups),
			wsrl1: 'WSRL-1',
			wsrl2: 'WSRL-2',
			wsrl3: 'WSRL-3',
		});

		expect(result).toEqual(
			expect.objectContaining({
				wsrl1: 'WSRL-1',
				wsrl2: 'WSRL-2',
				wsrl3: 'WSRL-3',
			}),
		);

		const restored = toEnrichmentFormValue({
			...result,
			is24HoursValue: null,
			isMainShopWalkthrough: null,
			locationWorkingDays: null,
		});

		expect(restored.is24HoursValue).toBe('No');
		expect(restored.isMainShopWalkthrough).toBe(false);
		expect(restored.locationWorkingDays).toEqual([]);
	});
});
