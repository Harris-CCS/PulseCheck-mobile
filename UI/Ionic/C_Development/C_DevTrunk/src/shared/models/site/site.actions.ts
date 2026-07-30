import { Action } from '@ngrx/store';
import { Site } from './site.model';

export const UPDATE = 'UPDATE';
export const UPDATE_DEPARTMENTS = 'UPDATE_DEPARTMENTS';
export const RESET = 'RESET';

export class Update implements Action {
    readonly type = UPDATE;

    constructor(public payload: Site) {}
}

export class UpdateDepartments implements Action {
    readonly type = UPDATE_DEPARTMENTS;

    constructor(public payload: Site) {}
}

export class Reset implements Action {
    readonly type = RESET;

    constructor(public payload: Site) {}
}

export type All = Update | UpdateDepartments | Reset;
