import type { CountryDTO, IdCodeDescriptionDto } from '../../models';
import { CURRENCY_COUNTRY_CODE, findCountryCurrency } from './operational-schedule.constants';

function currency(code: string): IdCodeDescriptionDto {
	return { id: 1, code, description: code };
}

function country(codes: Partial<CountryDTO>): CountryDTO {
	return { id: 1, name: 'Country', code: '', codeIso: '', codeAlternative: '', ...codes };
}

describe('country currency defaults', () => {
	it.each([
		['AT', 'AUT'],
		['BE', 'BEL'],
		['BG', 'BGR'],
		['HR', 'HRV'],
		['CY', 'CYP'],
		['EE', 'EST'],
		['FI', 'FIN'],
		['FR', 'FRA'],
		['DE', 'DEU'],
		['GR', 'GRC'],
		['IE', 'IRL'],
		['IT', 'ITA'],
		['LV', 'LVA'],
		['LT', 'LTU'],
		['LU', 'LUX'],
		['MT', 'MLT'],
		['NL', 'NLD'],
		['PT', 'PRT'],
		['SK', 'SVK'],
		['SI', 'SVN'],
		['ES', 'ESP'],
		['AD', 'AND'],
		['MC', 'MCO'],
		['SM', 'SMR'],
		['VA', 'VAT'],
		['ME', 'MNE'],
		['XK', 'XKX'],
	])('defaults to EUR for %s / %s using any country identifier', (code, iso) => {
		const euro = currency('EUR');
		const options = [currency('DEM'), currency('BGN'), currency('HRK'), euro];

		expect(findCountryCurrency(options, country({ code }))).toBe(euro);
		expect(findCountryCurrency(options, country({ codeIso: iso }))).toBe(euro);
		expect(findCountryCurrency(options, country({ codeAlternative: iso }))).toBe(euro);
	});

	it.each(['CZ', 'DK', 'HU', 'PL', 'RO', 'SE'])(
		'does not default to EUR for non-euro EU country %s',
		code => {
			expect(findCountryCurrency([currency('EUR')], country({ code }))).toBeUndefined();
		},
	);

	it.each([
		['XAF', ['CM', 'CF', 'TD', 'CG', 'GQ', 'GA']],
		['XOF', ['BJ', 'BF', 'CI', 'GW', 'ML', 'NE', 'SN', 'TG']],
		['XCD', ['AG', 'AI', 'DM', 'GD', 'MS', 'KN', 'LC', 'VC']],
		['XPF', ['PF', 'NC', 'WF']],
		['CHF', ['CH', 'LI']],
		['AUD', ['AU', 'CC', 'CX', 'HM', 'KI', 'NR', 'NF', 'TV']],
		['NZD', ['NZ', 'CK', 'NU', 'PN', 'TK']],
		['USD', ['US', 'EC', 'SV', 'TL', 'PA', 'FM', 'MH', 'PW']],
	] as const)('supports all listed countries sharing %s', (code, countries) => {
		const option = currency(code);
		for (const countryCode of countries) {
			expect(findCountryCurrency([option], country({ code: countryCode }))).toBe(option);
		}
	});

	it.each([
		['GH', 'GHC', 'GHS'],
		['MZ', 'MZM', 'MZN'],
		['TR', 'TRL', 'TRY'],
		['DE', 'DEM', 'EUR'],
		['GW', 'GWP', 'XOF'],
		['EC', 'ECS', 'USD'],
	])('ignores obsolete %s currency %s even when returned before %s', (code, oldCode, currentCode) => {
		const current = currency(currentCode);
		expect(findCountryCurrency([currency(oldCode), current], country({ code }))).toBe(current);
		expect(findCountryCurrency([currency(oldCode)], country({ code }))).toBeUndefined();
	});

	it('excludes historical and non-currency codes from the defaulting map', () => {
		const excluded = [
			'ADP',
			'AFA',
			'ANG',
			'AON',
			'AOR',
			'ATS',
			'AZM',
			'BEF',
			'BGN',
			'BYB',
			'CFP',
			'CYP',
			'DEM',
			'DEM3',
			'ECS',
			'EEK',
			'ESP',
			'FIM',
			'FRF',
			'GHC',
			'GRD',
			'GWP',
			'HRK',
			'IEP',
			'ITL',
			'LTL',
			'LUF',
			'LVL',
			'MGF',
			'MIL',
			'MRO',
			'MTL',
			'MZM',
			'NLG',
			'PTE',
			'REFD',
			'RMB',
			'ROL',
			'SDP',
			'SIT',
			'SKK',
			'SLL',
			'SRG',
			'STD',
			'SVC',
			'TJR',
			'TMM',
			'TPE',
			'TRL',
			'VEB',
			'VOID',
			'XDS',
			'XEU',
			'YUM',
			'ZMK',
			'ZRN',
			'ZWD',
		];
		for (const code of excluded) {
			expect(CURRENCY_COUNTRY_CODE[code]).toBeUndefined();
		}
	});

	it('leaves countries without a mapped available currency unselected', () => {
		expect(findCountryCurrency([currency('DEM')], country({ code: 'DE' }))).toBeUndefined();
		expect(findCountryCurrency([currency('AFA')], country({ code: 'AF' }))).toBeUndefined();
		expect(findCountryCurrency([currency('EUR')], country({ code: 'UNKNOWN' }))).toBeUndefined();
		expect(findCountryCurrency([currency('EUR')], country({}))).toBeUndefined();
		expect(findCountryCurrency([currency('EUR')], null)).toBeUndefined();
		expect(findCountryCurrency([], country({ code: 'DE' }))).toBeUndefined();
	});

	it('preserves API order when different country identifiers match different current currencies', () => {
		const peso = currency('CLP');
		const dollar = currency('USD');
		const conflictingCountry = country({ code: 'US', codeIso: 'CHL' });
		expect(findCountryCurrency([peso, dollar], conflictingCountry)).toBe(peso);
		expect(findCountryCurrency([dollar, peso], conflictingCountry)).toBe(dollar);
	});
});
