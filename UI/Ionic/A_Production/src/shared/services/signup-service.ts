import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../providers/pulse-http-client/pulse-http-client';

@Injectable()
export class SignupService {

	constructor(
		private requestProvider: PulseHttpClientProvider
	) {}

	signup(data, patientId) {
		return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/patient/signup", {
			"Ibex": patientId,
			"RoleId": data.roleId,
			"TimeSeen": data.date
		})
	}
}
