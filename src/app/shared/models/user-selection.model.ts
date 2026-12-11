export interface IOptions {
    id?: number | string;
    value?: string;
    label?: string;
}

export class UserOptions implements IOptions {
    constructor(public id?: number, public value?: string, public label?: string) {}
}
