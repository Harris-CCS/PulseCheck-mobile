import { BoardFilters, initialFilters } from './tracking-board.model';
import * as BoardFilterActions from './tracking-board.actions';
import { Storage } from "../../utils/storage";

export type Action = BoardFilterActions.All;

export function BoardFiltersReducer (
	state: BoardFilters = initialFilters,
	action: Action
) {
	let newState;

	switch (action.type) {
		case BoardFilterActions.UPDATE_ASSIGNEE:
			newState =  Object.assign({}, state, {
				assigneeFilterCode: action.payload
			});
			break;
		case BoardFilterActions.UPDATE_AREA:
			newState = Object.assign({}, state, {
				area: action.payload
			});
			break;
		case BoardFilterActions.UPDATE_DISPO_FILTER:
			newState = Object.assign({}, state, {
				dispoFilter: action.payload
			});
			break;
		case BoardFilterActions.UPDATE_ADDITIONAL_FILTERS:
			newState = Object.assign({}, state, {
				additionalFilters: action.payload
			});
			break;
		case BoardFilterActions.RESET:
			Object.assign({}, state, initialFilters);
			break;
		default:
		return state;
	}
	
	Storage.set("boardFilters", newState);
	return newState;
}
