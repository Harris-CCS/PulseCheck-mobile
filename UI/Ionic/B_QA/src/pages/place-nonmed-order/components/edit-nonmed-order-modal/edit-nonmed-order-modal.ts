import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NavParams, ViewController, IonicPage } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';

@IonicPage()
@Component({
    selector: 'edit-nonmed-order-modal',
    templateUrl: 'edit-nonmed-order-modal.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class EditNonMedOrderModal {
    private order;
    private services;
    private selectedServicesCount:number;

    constructor(
        private viewCtrl: ViewController,
        private params: NavParams,
        private globals: GlobalVars,
    ) {
        this.order = this.params.get('order');
        this.selectedServicesCount = 0;
        this.services = this._cloneServices(this.order.Services);
    }
    
    onCancelClicked() {
        this.dismiss(); 
    }

    onOkClicked() {
        //update order services
        this.order.Services = this.services;
        this.dismiss(true);
    }

    dismiss(data?) {
        this.viewCtrl.dismiss(data);
    }

    private _cloneQueries(queries) {
        //copy queries so we can restore them if the user cancels
        let clonedQueries = [];

        for (let i=0; i<queries.length; i++) {
            clonedQueries.push(Object.assign({}, queries[i]));
        }

        return clonedQueries;
    }

    private _cloneServices(services) {
        //copy services so we can restore them if the user cancels
        let clonedServices = [];

        for (let i=0; i<services.length; i++) {
            clonedServices.push(Object.assign({}, services[i], {
                Queries: this._cloneQueries(services[i].Queries)
            }));

            if (services[i].selected) {
                //count selected services in order to hide the ok button if value is 0
                this.selectedServicesCount++;
            }
        }
        
        return clonedServices;
    }

    onSelect(item) {
        item.selected ? this.selectedServicesCount++ : this.selectedServicesCount--;
    }
}
