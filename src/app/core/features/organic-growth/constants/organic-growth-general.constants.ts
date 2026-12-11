import { IHeaderAction } from "app/core/features/organic-growth/models/organic-growth.model";

export enum ORGANIC_GROWTH_PERIOD_STATUS {
    OPEN = 'Ready for Review',
    UPCOMING = 'Upcoming',
    CLOSED = 'Closed Month',
    REOPENED = 'Reopened Month'
}

export enum ORGANIC_GROWTH_STATUSES {
    READY_FOR_REVIEW = 'Ready for Review',
    REVIEW_COMPLETE = 'Review Complete',
    REOPENED = 'Reopened'
}

export const CLOSE_ACTION: IHeaderAction = {
    action: 'Close',
    status: 'Review Complete'
};

export const REOPEN_ACTION: IHeaderAction = {
    action: 'Reopen',
    status: 'Reopened'
};

export const MONTH_YEAR_FORMAT = 'MMMM y';

export enum ORGANIC_GROWTH_SCOPES {
    IN_SCOPE = 'In Scope',
    NOT_IN_SCOPE = 'Not In Scope'
}

export const NAVIGATION_INFO = 'Press to view the full shop details';

export const MAX_CHARACTER = 50;

export const ORGANIC_GROWTH_DIALOG_ACTIONS = {
    CONFIRM: 'confirm'
} as const;
