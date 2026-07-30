import { Auth, initialAuth } from './auth.model';
import * as AuthActions from './auth.actions';
import { Storage } from "../../utils/storage";

export type Action = AuthActions.All;

export function AuthReducer (
	state: Auth = Storage.get("authentication") || initialAuth,
	action: Action
) {
	let newState;

	switch (action.type) {
		case AuthActions.AUTHENTICATE:
			newState = Object.assign({}, state, {
				userName: action.payload.userName,
				isAuthenticated: action.payload.isAuthenticated,
				access_token: action.payload.access_token,
				refresh_token: action.payload.refresh_token,
				expires_in: action.payload.expires_in,
				timestamp: action.payload.timestamp,
				token_type: action.payload.token_type
			});
			break;
		case AuthActions.REFRESH_TOKEN:
			newState = Object.assign({}, state, {
				access_token: action.payload.access_token,
				refresh_token: action.payload.refresh_token,
				expires_in: action.payload.expires_in,
				timestamp: action.payload.timestamp
			});
			break;
		case AuthActions.LOGOUT:
			newState = Object.assign({}, state, {
				userName: '',
				isAuthenticated: false,
				access_token: "",
				refresh_token: "",
				expires_in: null,
				token_type: "",
				timestamp: null
			});
			break;
		case AuthActions.RESET:
			newState = Object.assign({}, state, initialAuth);
			break;
		default:
			return state;
	}

	Storage.set("authentication", newState);
	return newState;
}
