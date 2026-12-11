export interface HttpLocationCustomError {
    code: number;
    message: string;
    status: string;
    timestamp: Date;
}

export const LAYOUT_ERROR_CODES = {
    LOWER_BOUND: 2021,
    UPPER_BOUND: 2400
};
