import { Site, initialSite } from './site.model';
import * as SiteActions from './site.actions';
import { Storage } from "../../utils/storage";

export type Action = SiteActions.All;

export function SiteReducer (
	state: Site = initialSite,
	action: Action
) {
	let newState;

	switch (action.type) {
		case SiteActions.UPDATE:
			newState =  Object.assign({}, state, action.payload);
			break;
		case SiteActions.UPDATE_DEPARTMENTS:
			newState = Object.assign({}, state, {
				Departments: action.payload.Departments
			});
			break;
		case SiteActions.RESET:
			Object.assign({}, state, initialSite);
			break;
		default:
		return state;
	}
	
	Storage.set("site", newState && newState.Id);
	return newState;
}
