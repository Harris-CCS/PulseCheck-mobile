import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from './../../../shared/providers/pulse-http-client/pulse-http-client';

@Injectable()
export class SiteLocationsService {
    constructor(private requestProvider: PulseHttpClientProvider) {}

    fetchSiteLocations() {
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, "/site/locations");
    }

    setPatientBed(patientId, locationId) {
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/patient/bed",{
            "Ibex": patientId,
            "LocationId": locationId
        });
    }
}
