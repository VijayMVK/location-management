export interface IRowError {
    code?: string;
    field?: string;
    fieldName?: string;
    message?: string;
    errorMessage?: string;
    objectName?: string;
}
export class RowError implements IRowError {
    constructor(
        public code?: string,
        public field?: string,
        public fieldName?: string,
        public message?: string,
        public errorMessage?: string,
        public objectName?: string
    ) {}
}
