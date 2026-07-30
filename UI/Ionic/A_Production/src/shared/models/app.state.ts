import { Site } from './site/site.model';
import { Auth } from './auth/auth.model';
import { BoardFilters } from './tracking-board/tracking-board.model';

export interface AppState {  
    site: Site;
    auth: Auth;
    boardFilters: BoardFilters;
}