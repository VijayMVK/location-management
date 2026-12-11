export interface IdCodeShortDescriptionDto {
	id: number;
	code: string;
	description: string;
	shortCode: string;
}

export interface IdCodeDescriptionDto {
	id: number;
	code: string;
	description: string;
	displayBrand?: string;
	brandRegion?: string;
}

export interface IdCodeDto {
	id: number;
	code: string;
	displayBrand?: string;
	brandRegion?: string;
}

export interface TransitLocationDTO {
	id: number;
	name: string;
	type: IdNameDto | null;
	city?: IdNameDto | null;
}

export interface IdNameDto {
	id: number;
	name: string;
}

/** Country lookup returned for the selected location country. */
export interface CountryDTO extends IdNameDto {
	code: string;
	codeIso: string;
	codeAlternative: string;
}

export interface SCCompany {
	id: string;
	code: string;
	name: string;
	group: string;
	cfinCode: string;
	/** Present on company lookup; may be omitted on overview payloads. */
	subregion?: {
		id: number;
		code: string;
		name: string;
	};
	country: {
		id: number;
		code: string;
		name: string;
	};
	cluster?: {
		id: number;
		code: string;
		name: string;
	};
	/** Present on company lookup; overview often uses flat `row.region` instead. */
	region?: {
		id: number;
		code: string;
		name: string;
	};
	businessUnit?: {
		id: number;
		code: string;
		name: string;
	};
}
