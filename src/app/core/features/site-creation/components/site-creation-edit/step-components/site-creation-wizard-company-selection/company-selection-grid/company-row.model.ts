/** Flattened view of a company, since the grid filters and sorts on primitive cell values. */
export interface CompanyRow {
	id: string;
	/** Company code and legal name shown as one searchable value. */
	company: string;
	subregionName: string;
	countryName: string;
}
