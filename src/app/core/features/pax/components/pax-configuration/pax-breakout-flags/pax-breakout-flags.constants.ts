import { FormControl } from "@angular/forms";
import { environment } from "src/environments/environment";

export interface PaxBreakoutFlags {
	byTerminalStore: boolean;
	byDestination: boolean | null;
	byDestinationByTerminal: boolean | null;
}

export interface PaxBreakoutFlagsForm {
	byTerminalStore: FormControl<boolean>;
	byDestination: FormControl<boolean | null>;
	byDestinationByTerminal: FormControl<boolean | null>;
}

export class PaxConfigurationFlagsDTO {
    operationId: number;
    paxByTerminalStore: boolean;
    paxByDestination: boolean;
    paxByDestinationByTerminal: boolean;

    constructor(operationId: number, breakoutflags: PaxBreakoutFlags) {
        this.operationId = operationId;
        this.paxByTerminalStore = breakoutflags.byTerminalStore;
        this.paxByDestination = breakoutflags.byDestination;
        this.paxByDestinationByTerminal = breakoutflags.byDestinationByTerminal;
    }

    static toPaxBreakoutFlags(flags: PaxConfigurationFlagsDTO): PaxBreakoutFlags {
        return {
            byTerminalStore: flags.paxByTerminalStore,
            byDestination: flags.paxByDestination,
            byDestinationByTerminal: flags.paxByDestinationByTerminal,
        };
    }
}

export const PAX_BREAKOUT_FLAGS_PRISTINE_TOOLTIP = 'Please make a change before saving.';
export const PAX_BREAKOUT_FLAGS_REQUIRED_TOOLTIP = 'All fields are required.';

export const DEFAULT_PAX_BREAKOUT_FLAGS: PaxBreakoutFlags = {
	byTerminalStore: true,
	byDestination: null,
	byDestinationByTerminal: null,
};

export const PAX_CONFIGURATION_API_URL = `${environment.serverApiUrl}api/sm/pax`;
export const API_PAX_CONFIGURATION_BREAKOUT_FLAGS = `${PAX_CONFIGURATION_API_URL}/configuration-flags`;
