import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import {
	buildShopSizeSavePair,
	pickShopSizeDisplayValue,
	shopSizeHistoryFieldName,
} from './shop-size-unit.utils';

describe('shop-size-unit.utils', () => {
	it('picks sqf for SQF users and sqm for SQM users without converting', () => {
		expect(pickShopSizeDisplayValue(200, 2152.78, SQFT_VALUE)).toBe(2152.78);
		expect(pickShopSizeDisplayValue(200, 2152.78, SQM_VALUE)).toBe(200);
	});

	it('sends only the edited unit on save', () => {
		expect(
			buildShopSizeSavePair({
				editedIn: SQFT_VALUE,
				unitOfMeasure: SQFT_VALUE,
				displayValue: 10,
				loadedSqm: 200,
				loadedSqf: 2152.78,
			}),
		).toEqual({ sqm: null, sqf: 10 });

		expect(
			buildShopSizeSavePair({
				editedIn: SQM_VALUE,
				unitOfMeasure: SQM_VALUE,
				displayValue: 50,
				loadedSqm: 200,
				loadedSqf: 2152.78,
			}),
		).toEqual({ sqm: 50, sqf: null });
	});

	it('sends the loaded pair unchanged when the field was not edited', () => {
		expect(
			buildShopSizeSavePair({
				editedIn: null,
				unitOfMeasure: SQFT_VALUE,
				displayValue: 2152.78,
				loadedSqm: 200,
				loadedSqf: 2152.78,
			}),
		).toEqual({ sqm: 200, sqf: 2152.78 });
	});

	it('maps history field names to Sqf variants for SQF users', () => {
		expect(shopSizeHistoryFieldName('totalContractualSpace', SQFT_VALUE)).toBe(
			'totalContractualSpaceSqf',
		);
		expect(shopSizeHistoryFieldName('totalCommercialSpace', SQM_VALUE)).toBe(
			'totalCommercialSpace',
		);
	});
});
