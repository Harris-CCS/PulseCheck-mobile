import { Component } from '@angular/core';
import { IonicPage, NavParams, ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';
import { PlaceNonMedOrderService } from '../../services/place-nonmed-order-service'

@IonicPage({
    name: 'non-med-search'
})

@Component({
	selector: 'non-med-search',
	templateUrl: 'non-med-search.html',
})

export class NonMedSearchPage {
    private patientId;
    private selectedItems = [];
    private searchStr;
    private orders;
    private ordersSubscription;
    private shouldShowCancel;

	constructor(
        private globals: GlobalVars,
        private params: NavParams,
        private modalCtrl: ModalController,
        private placeNonMedOrderService: PlaceNonMedOrderService
	) {
        this.patientId = this.params.get('patientId');
        this.shouldShowCancel = true;

        this.placeNonMedOrderService.getFavoriteChangeNotifier().subscribe(service => {
            if (!this.orders || !this.orders.length) {
                return;
            }

            for (let i=0; i<this.orders.length; i++) {
                let searchServices = this.orders[i].Services;

                if (searchServices) {
                    for (let j=0; j<searchServices.length; j++) {
                        if (searchServices[j].Number == service.Number) {
                            searchServices[j].IsUserFavorite = service.IsUserFavorite;
                            searchServices[j].original.IsUserFavorite = service.IsUserFavorite;
                        }
                    }
                }
            }
        }) 
    }

    onSearch() {
        if (this.searchStr && this.searchStr.trim().length > 1) {
            let result = this.placeNonMedOrderService.searchOrders(this.searchStr, this.patientId);
            this.ordersSubscription = result && result.subscribe(data => {
                this.orders = data;
            });
        }
        this.orders = null;
        this.selectedItems = [];
    }

    ionViewWillUnload() {
        this.ordersSubscription && this.ordersSubscription.unsubscribe();
        this.ordersSubscription = undefined;
    }

    onCreateOrderClicked() {
        let orderMeds = this.modalCtrl.create('ConfirmNonMedOrderModal', {
			patientId: this.patientId,
            orders: this.selectedItems,
            attendingPhysicianId: this.params.get('attendingPhysicianId')
        });
        
        orderMeds.onDidDismiss(data => {
            //restore original values
            if (data) {
                this.orders = this.placeNonMedOrderService.getOriginalSearch();
                this.selectedItems = [];
            }
        });

        orderMeds.present();
    }
}
