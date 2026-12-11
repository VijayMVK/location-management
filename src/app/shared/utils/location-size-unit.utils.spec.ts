import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { pickLocationSizeOverviewDisplayValue } from './location-size-unit.utils';

describe('location-size-unit.utils', () => {
	const row = {
		totalCommercialSpace: 100.25,
		totalCommercialSpaceSqf: 1079.08,
		totalSqm: 100.25,
		totalSqf: 1079.08,
		totalFrontOfHouseSqm: 1204,
		totalFrontOfHouseSqf: 12959.75,
		totalBackOfHouseSqm: 988,
		totalBackOfHouseSqf: 10634.74,
		unmappedSpace: 496,
		unmappedSpaceSqf: 5338.9,
	};

	it('picks SQF companions for SQF users without converting', () => {
		expect(pickLocationSizeOverviewDisplayValue(row, 'totalCommercialSpace', SQFT_VALUE)).toBe(1079.08);
		expect(pickLocationSizeOverviewDisplayValue(row, 'totalSqm', SQFT_VALUE)).toBe(1079.08);
		expect(pickLocationSizeOverviewDisplayValue(row, 'totalFrontOfHouseSqm', SQFT_VALUE)).toBe(12959.75);
		expect(pickLocationSizeOverviewDisplayValue(row, 'totalBackOfHouseSqm', SQFT_VALUE)).toBe(10634.74);
		expect(pickLocationSizeOverviewDisplayValue(row, 'unmappedSpace', SQFT_VALUE)).toBe(5338.9);
	});

	it('picks SQM fields for SQM users without converting', () => {
		expect(pickLocationSizeOverviewDisplayValue(row, 'totalCommercialSpace', SQM_VALUE)).toBe(100.25);
		expect(pickLocationSizeOverviewDisplayValue(row, 'totalSqm', SQM_VALUE)).toBe(100.25);
	});
});
