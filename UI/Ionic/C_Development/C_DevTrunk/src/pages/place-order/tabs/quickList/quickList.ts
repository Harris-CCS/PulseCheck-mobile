import { Component } from '@angular/core';
import { IonicPage, NavParams, ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';
import { PlaceOrderService } from '../../services/place-order-service';

@IonicPage({
    name: 'quickList'
})

@Component({
	selector: 'quick-list',
	templateUrl: 'quickList.html',
})

export class QuickListPage {
    private orders;
    private patientId;
    private selectedItems;
    private ordersSubscription;

	constructor(
        private globals: GlobalVars,
        private placeOrderService: PlaceOrderService,
        private params: NavParams,
        private modalCtrl: ModalController
	) { 
        this.selectedItems = [];
        this.patientId = this.params.get('patientId');
        this.ordersSubscription = this.placeOrderService.fetchQuickList(this.patientId)
        .subscribe(data => {
            this.orders = data;
        }, error => {
            this.orders = [];
        });
    }

    ionViewWillUnload() {
        this.ordersSubscription && this.ordersSubscription.unsubscribe();
        this.ordersSubscription = undefined;
    }

    onCreateOrderClicked() {
		let orderMeds = this.modalCtrl.create('ConfirmOrderModal', {
			patientId: this.patientId,
            medications: this.selectedItems,
            type: 'ql',
            attendingPhysicianId: this.params.get('attendingPhysicianId')
        });
        
        orderMeds.onDidDismiss(data => {
            //restore original values
            if (data) {
                this.orders = this.placeOrderService.getOriginalQuickList();
                this.selectedItems = [];
            }
        });

        orderMeds.present();
    }
}
