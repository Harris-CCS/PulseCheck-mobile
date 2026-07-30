import { Action } from '@ngrx/store';
import { Auth } from './auth.model';

export const AUTHENTICATE = 'AUTHENTICATE';
export const REFRESH_TOKEN = 'REFRESH_TOKEN';
export const LOGOUT = 'LOGOUT';
export const RESET = 'RESET';

export class Authenticate implements Action {
    readonly type = AUTHENTICATE;

    constructor(public payload: Auth) {}
}

export class RefreshToken implements Action {
    readonly type = REFRESH_TOKEN;

    constructor(public payload: Auth) {}
}

export class Logout implements Action {
    readonly type = LOGOUT;

    constructor() {}
}

export class Reset implements Action {
    readonly type = RESET;
}

export type All = Authenticate | RefreshToken | Logout | Reset;
