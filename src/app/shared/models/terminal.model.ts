import { IAirport } from './airport.model';

export interface ITerminal {
    id?: number;
    code?: string;
    name?: string;
    description?: string;
    airport?: IAirport;
    label?: string;
}
