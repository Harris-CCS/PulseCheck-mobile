import { Component } from '@angular/core';
import { IonicPage, NavParams, ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';
import { PlaceOrderService } from '../../services/place-order-service';

@IonicPage({
    name: 'search'
})

@Component({
	selector: 'search',
	templateUrl: 'search.html',
})

export class SearchPage {
    private orders$;
    private shouldShowCancel;
    private searchStr;
    private patientId;
    private selectedItems;
    private groupDetails;
    private fetchGroupSubscribe;

	constructor(
        private globals: GlobalVars,
        private params: NavParams,
        private placeOrderService: PlaceOrderService,
        private modalCtrl: ModalController
	) {
        this.shouldShowCancel = true;
        this.selectedItems = [];
        this.patientId = this.params.get('patientId');
    }

    onSearch() {
        if (this.searchStr && this.searchStr.trim().length > 1) {
            this.orders$ = this.placeOrderService.searchMedications(this.searchStr);
        }
        this.selectedItems = [];
    }

    onSelect(order) {
        if (!order.Medications && !order.loading) {
            //get item groups if they are not loaded or in progress
            this.fetchGroupSubscribe = this.placeOrderService.fetchBrandGroup(this.patientId, order).subscribe(data =>{
                //trigger a change for collapsible-list directive in order to trigger a refresh
                this.groupDetails = order;
            });
        } 
    }

    onCreateOrderClicked() {
        let orderMeds = this.modalCtrl.create('ConfirmOrderModal', {
			patientId: this.patientId,
            medications: this.selectedItems,
            attendingPhysicianId: this.params.get('attendingPhysicianId')
        });
        
        orderMeds.onDidDismiss(data => {
            //restore original values for loaded groups if data
            if (data) {
                this.placeOrderService.getOriginalGroups(true);
                this.selectedItems = [];
            }
        });

        orderMeds.present();
    }

    ionViewWillUnload() {
        this.fetchGroupSubscribe && this.fetchGroupSubscribe.unsubscribe();
        this.fetchGroupSubscribe = undefined;
    }
}
