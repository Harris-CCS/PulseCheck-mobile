import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../providers/pulse-http-client/pulse-http-client';
import { Store } from '@ngrx/store';
import { AppState } from '../models/app.state';
import { Subject } from 'rxjs/Rx';
import { GlobalVars } from './../utils/globals'

@Injectable()
export class OrderService {
    private medsMeta:any = {};
    private fieldAuthrozations = {};
    // private authDetails;
    private authType;
    private userInfo;
    private orderPlaced$: Subject<boolean> = new Subject();

	constructor(
        private requestProvider: PulseHttpClientProvider,
        private store: Store<AppState>,
        private globals: GlobalVars
    ) {
        this.store.select('site').subscribe(data => {
            this.userInfo = data.UserInfo;
            this.fetchAuthType();
            this.fetchMedsMeta();
        });
    }
    
    fetchMedsMeta() {
        this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, '/site/meds/meta').subscribe(data => {
            this._mapFieldAuthorizations(data.dataitems && data.dataitems.Options);
            this.medsMeta = data;
        }, error => {
            this.medsMeta = {}
        });
    }

    getAvailableUnits() {
        return (this.medsMeta.unitopts && this.medsMeta.unitopts.Options) || [];
    }

    getAvailableRoutes() {
        return (this.medsMeta.routeopts && this.medsMeta.routeopts.Options) || [];
    }

    getAvailableAllergyOverrides() {
        return (this.medsMeta.algoverride && this.medsMeta.algoverride.Options) || [];
    }

    getAvailableMedicationOverrides() {
        return (this.medsMeta.medoverride && this.medsMeta.medoverride.Options) || [];
    }

    getAvailableScheduleOptions() {
        return (this.medsMeta.scheduleopts && this.medsMeta.scheduleopts.Options) || [];
    }

    getOrderingOnlyPhysiciansOptions() {
        return (this.medsMeta.orderingonlyphysicianopts && this.medsMeta.orderingonlyphysicianopts.Options) || [];
    }

    getOrderingPhysicianOptions() {
        return (this.medsMeta.orderingphysicianopts && this.medsMeta.orderingphysicianopts.Options) || [];
    }

    getServiceOptions() {
        return (this.medsMeta.serviceopts && this.medsMeta.serviceopts.Options) || [];
    }

    getIndicationOptions() {
        return (this.medsMeta.indicationopts && this.medsMeta.indicationopts.Options) || [];
    }

    getUserInfo() {
        return this.userInfo;
    }

    getOrderPlacedNotifier() {
        return this.orderPlaced$;
    }

    fetchAuthType() {
        this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET,
            '/site/option/?name=MED_SVC_AUTHENTICATION'
        ).subscribe(data => {
            this.authType = data;
        }, error => {
            this.authType = 'N';
        });
    }

    getAuthType() {
        return this.authType;
    }

    private _mapFieldAuthorizations(authorizations) {
        if (!authorizations) {
           return; 
        }
        
        //get authorizations for edit med order fields
        for (let i=0; i<authorizations.length; i++) {
            let auth = authorizations[i];
            
            this.fieldAuthrozations[auth.Text] = {
                present: auth.Value !== 'A',//if 'A' then absent, otherwise it's present
                required: auth.Value == 'R'// if 'R', then field is required (mandatory)
            }
        }
    }

    getFieldAuthorizations() {
        return this.fieldAuthrozations;
    }
}
