import { ICompany } from 'app/shared/models/company.model';
import { IOperation } from './operation.model';
import { ITerminal } from './terminal.model';

export interface IRuleAggregation {
    id?: number;
    company?: ICompany;
    operation?: IOperation;
    terminal?: ITerminal;
    terminalPassengerType?: string;
    mainShopId?: number;
    name?: string;
    localStoreName?: string;
    includedInAggregation?: boolean;
}
