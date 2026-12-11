import { IdCodeDto, IdNameDto, TransitLocationDTO } from '.';
import { findByCode } from '..';

export interface IdCodeNameDto {
	id: number;
	code: string;
	name: string;	
}

/** Values held by the Physical Location form. */
export interface PhysicalLocationFormValue {
	city: number | null;
	transitLocation: number | null;
	terminal: number | null;
	terminalPassengerType: string | null;
	gate: string;
	address: string;
	postCode: string;
	securityZone: string | null;
	concourse: string | null;
	schengenStatus: string | null;
}

/** Payload emitted to the parent once Step 4 is completed and the user selects Next. */
export interface PhysicalLocationStepResult
	extends Pick<
		PhysicalLocationFormValue,
		'terminalPassengerType' | 'address' | 'postCode' | 'securityZone' | 'concourse'
	> {
	city: IdNameDto;
	transitLocation: TransitLocationDTO;
	terminal: IdNameDto;
	gate: string | null;
	schengenStatus: IdCodeDto | null;
}

/** Draft payload with the completed result's shape and nullable lookup selections. */
export interface PhysicalLocationDraftResult
	extends Omit<PhysicalLocationStepResult, 'city' | 'transitLocation' | 'terminal'> {
	city: IdNameDto | null;
	transitLocation: TransitLocationDTO | null;
	terminal: IdNameDto | null;
}

/** Converts raw form values to the Physical Location API shape without enforcing completion rules. */
export function toPhysicalLocationDraftResult(
	raw: PhysicalLocationFormValue,
	cities: IdNameDto[],
	transitLocations: TransitLocationDTO[],
	terminals: IdNameDto[],
	schengenStatuses: IdCodeDto[],
): PhysicalLocationDraftResult {
	return {
		city: cities.find(option => option.id === raw.city) ?? null,
		transitLocation: transitLocations.find(location => location.id === raw.transitLocation) ?? null,
		terminal: terminals.find(option => option.id === raw.terminal) ?? null,
		terminalPassengerType: raw.terminalPassengerType,
		gate: raw.gate.trim() || null,
		address: raw.address.trim(),
		postCode: raw.postCode.trim(),
		securityZone: raw.securityZone,
		concourse: raw.concourse,
		schengenStatus: findByCode(schengenStatuses, raw.schengenStatus),
	};
}

/** Converts a valid Physical Location form value into its submission payload. */
export function toPhysicalLocationStepResult(
	raw: PhysicalLocationFormValue,
	cities: IdNameDto[],
	transitLocations: TransitLocationDTO[],
	terminals: IdNameDto[],
	schengenStatuses: IdCodeDto[],
): PhysicalLocationStepResult | null {
	const result = toPhysicalLocationDraftResult(raw, cities, transitLocations, terminals, schengenStatuses);
	const { city, transitLocation, terminal } = result;
	if (!city || !transitLocation || !terminal) {
		return null;
	}
	return { ...result, city, transitLocation, terminal };
}

/** Restores the Physical Location form value from a saved result. */
export function toPhysicalLocationFormValue(result: PhysicalLocationDraftResult): PhysicalLocationFormValue {
	return {
		city: result.city?.id ?? null,
		transitLocation: result.transitLocation?.id ?? null,
		terminal: result.terminal?.id ?? null,
		terminalPassengerType: result.terminalPassengerType,
		gate: result.gate ?? '',
		address: result.address,
		postCode: result.postCode,
		securityZone: result.securityZone,
		concourse: result.concourse,
		schengenStatus: result.schengenStatus?.code ?? null,
	};
}
