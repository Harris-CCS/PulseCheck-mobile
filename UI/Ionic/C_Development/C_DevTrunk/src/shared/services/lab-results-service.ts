import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../providers/pulse-http-client/pulse-http-client';
import { Subject } from 'rxjs/Rx';

@Injectable()
export class LabResultsService {
	private lateLabResults: Subject<any> = new Subject();
	private postToChartNotifier: Subject<any> = new Subject();

	constructor(
		private requestProvider: PulseHttpClientProvider
	) {}

	fetchLabResults(id) {
		return this.requestProvider.request(
			PulseHttpClientProvider.RequestType.GET,
			"/patient/"+ id + "/results"
		);
	}

	fetchLateLabResults(id) {
		this.requestProvider.request(
			PulseHttpClientProvider.RequestType.GET,
			"/patient/"+ id + "/lateresults"
		).subscribe(data => {
			this.lateLabResults.next(data);
		}, error => {
			this.lateLabResults.next([]);
		});
	}

	postToChart(id, values) {
		return this.requestProvider.request(
			PulseHttpClientProvider.RequestType.POST,
			"/patient/"+ id + "/results", values
		);
	}

	getLateLabResults() {
		return this.lateLabResults;
	}

	getNotifier() {
		return this.postToChartNotifier;
	}
}
