import { Component } from '@angular/core';
import { IonicPage, NavParams, ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';
import { PlaceOrderService } from '../../services/place-order-service';

@IonicPage({
    name: 'groups'
})

@Component({
	selector: 'groups-page',
    templateUrl: 'groups.html'
})

export class GroupsPage {
    private orders$;
    private patientId;
    private selectedItems;
    private fetchGroupSubscribe;
    private groupDetails;

	constructor(
        private globals: GlobalVars,
        private placeOrderService: PlaceOrderService,
        private params: NavParams,
        private modalCtrl: ModalController
	) {
        this.selectedItems = [];
        this.patientId = this.params.get('patientId');
        this.orders$ = this.placeOrderService.fetchMedications();
    }

    onSelect(order) {
        if (!order.Medications && !order.loading) {
            //get item groups if they are not loaded or in progress
            this.fetchGroupSubscribe = this.placeOrderService.fetchGroup(this.patientId, order).subscribe(data =>{
                //trigger a change for collapsible-list directive in order to trigger a refresh
                this.groupDetails = data;
            });
        } 
    }

    onCreateOrderClicked() {
        let orderMeds = this.modalCtrl.create('ConfirmOrderModal', {
			patientId: this.patientId,
            medications: this.selectedItems,
            type: 'mgp',
            attendingPhysicianId: this.params.get('attendingPhysicianId')
        });
        
        orderMeds.onDidDismiss(data => {
            //restore original values for loaded groups if data
            if (data) {
                this.placeOrderService.getOriginalGroups();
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
