import dayjs, { Dayjs } from 'dayjs/esm';
import utc from 'dayjs/esm/plugin/utc';
import { findByCode } from '..';
import { IdCodeDescriptionDto } from './placeholder.dtos';
import {
	OPENED_SHOP_STATUS_CODE,
	PLANNED_SHOP_STATUS_CODE,
} from '../step-components/site-creation-wizard-operational-schedule-details/operational-schedule.constants';

dayjs.extend(utc);

/** Values held by the Operational and Schedule Details form. */
export interface OperationalScheduleDetailsFormValue {
	reportingCurrency: string | null;
	totalOperationalSpace: number | null;
	pex: string | null;
	locationStatus: string | null;
	openingDate: Dayjs | null;
	projectedOpeningDate: Dayjs | null;
	reportingActiveStatus: string | null;
}

/** Payload emitted to the parent once Step 5 is completed and the user selects Next. */
export interface OperationalScheduleDetailsStepResult
	extends Omit<
		OperationalScheduleDetailsFormValue,
		'reportingCurrency' | 'pex' | 'locationStatus' | 'openingDate' | 'projectedOpeningDate'
	> {
	reportingCurrency: IdCodeDescriptionDto;
	pex: boolean | null;
	locationStatus: IdCodeDescriptionDto;
	openingDate: string | null;
	projectedOpeningDate: string | null;
}

export interface OperationalScheduleDetailsLookupDTOs {
	currencies: IdCodeDescriptionDto[];
	locationStatuses: IdCodeDescriptionDto[];
}

/** Draft payload with the completed result's shape and nullable lookup selections. */
export interface OperationalScheduleDetailsDraftResult
	extends Omit<OperationalScheduleDetailsStepResult, 'reportingCurrency' | 'locationStatus'> {
	reportingCurrency: IdCodeDescriptionDto | null;
	locationStatus: IdCodeDescriptionDto | null;
}

/** Converts raw form values to the Operational and Schedule Details API shape without enforcing completion rules. */
export function toOperationalScheduleDetailsDraftResult(
	raw: OperationalScheduleDetailsFormValue,
	lookupDTOs: OperationalScheduleDetailsLookupDTOs,
): OperationalScheduleDetailsDraftResult {
	const reportingCurrency = findByCode(lookupDTOs.currencies, raw.reportingCurrency);
	const locationStatus = findByCode(lookupDTOs.locationStatuses, raw.locationStatus);
	return {
		reportingCurrency,
		totalOperationalSpace: raw.totalOperationalSpace,
		pex: raw.pex === null ? null : raw.pex === 'YES',
		locationStatus,
		openingDate:
			locationStatus?.code === OPENED_SHOP_STATUS_CODE && raw.openingDate
				? raw.openingDate.format('YYYY-MM-DD')
				: null,
		projectedOpeningDate:
			locationStatus?.code === PLANNED_SHOP_STATUS_CODE && raw.projectedOpeningDate
				? raw.projectedOpeningDate.format('YYYY-MM-DD')
				: null,
		reportingActiveStatus: raw.reportingActiveStatus,
	};
}

/** Converts a valid Operational and Schedule Details form value into its submission payload. */
export function toOperationalScheduleDetailsStepResult(
	raw: OperationalScheduleDetailsFormValue,
	lookupDTOs: OperationalScheduleDetailsLookupDTOs,
): OperationalScheduleDetailsStepResult | null {
	const result = toOperationalScheduleDetailsDraftResult(raw, lookupDTOs);
	const { reportingCurrency, locationStatus } = result;
	if (
		!reportingCurrency ||
		!locationStatus ||
		(locationStatus.code === OPENED_SHOP_STATUS_CODE && !result.openingDate) ||
		(locationStatus.code === PLANNED_SHOP_STATUS_CODE && !result.projectedOpeningDate)
	) {
		return null;
	}
	return { ...result, reportingCurrency, locationStatus };
}

/** Restores the Operational and Schedule Details form value from a saved result. */
export function toOperationalScheduleDetailsFormValue(
	result: OperationalScheduleDetailsDraftResult,
): OperationalScheduleDetailsFormValue {
	const pexOption = result.pex ? 'YES' : 'NO';
	return {
		...result,
		reportingCurrency: result.reportingCurrency?.code ?? null,
		locationStatus: result.locationStatus?.code ?? null,
		pex: result.pex === null ? null : pexOption,
		// The calendar adapter uses UTC Day.js values for date-only selections.
		openingDate: result.openingDate ? dayjs.utc(result.openingDate) : null,
		projectedOpeningDate: result.projectedOpeningDate
			? dayjs.utc(result.projectedOpeningDate)
			: null,
	};
}
