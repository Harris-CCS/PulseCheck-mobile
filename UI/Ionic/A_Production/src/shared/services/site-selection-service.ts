import {Injectable} from '@angular/core';
import { PulseHttpClientProvider } from '../providers/pulse-http-client/pulse-http-client';
import { BehaviorSubject } from 'rxjs/Rx';
import { Observable } from 'rxjs/Observable';
import { Store } from '@ngrx/store';
import { Site } from '../models/site/site.model';
import { AppState } from '../models/app.state'; 
import * as SiteActions from '../models/site/site.actions';

@Injectable()
export class SiteSelectionService {
	private allSites: BehaviorSubject<any[]> = new BehaviorSubject([]);
	private siteState: Observable<Site>;

	constructor(
		private requestProvider: PulseHttpClientProvider,
		private store: Store<AppState>
	) {
		this.siteState = this.store.select('site');
		this.fetchSites();
	}

	fetchSites() {
		this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, "/sites").subscribe(data => {
			this.allSites.next(data);
		});
	}

	selectSite(site: Site) {
		this.store.dispatch(new SiteActions.Update(site));
	}

	getSite() {
		return this.siteState;
	}

	getSites() {
		return this.allSites;
	}
}
