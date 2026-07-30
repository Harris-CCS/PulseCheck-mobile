import { Action } from '@ngrx/store';
import { BoardFilters } from './tracking-board.model';

export const UPDATE_ASSIGNEE = 'UPDATE_ASSIGNEE';
export const UPDATE_AREA = 'UPDATE_AREA';
export const UPDATE_ADDITIONAL_FILTERS = 'UPDATE_ADDITIONAL_FILTERS';
export const UPDATE_DISPO_FILTER = 'UPDATE_DISPO_FILTER';
export const RESET = 'RESET';

export class UpdateAssignee implements Action {
    readonly type = UPDATE_ASSIGNEE;

    constructor(public payload: string) {}
}

export class UpdateArea implements Action {
    readonly type = UPDATE_AREA;

    constructor(public payload: string) {}
}

export class UpdateAdditionalFilters implements Action {
    readonly type = UPDATE_ADDITIONAL_FILTERS;

    constructor(public payload: any) {}
}

export class UpdateDispoFilter implements Action {
    readonly type = UPDATE_DISPO_FILTER;

    constructor(public payload: any) {}
}

export class Reset implements Action {
    readonly type = RESET;

    constructor(public payload: BoardFilters) {}
}

export type All = UpdateAssignee | UpdateArea | UpdateAdditionalFilters | UpdateDispoFilter | Reset;
