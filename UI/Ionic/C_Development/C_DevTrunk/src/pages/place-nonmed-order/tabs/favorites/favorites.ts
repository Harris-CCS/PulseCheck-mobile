import { Component, ChangeDetectorRef } from '@angular/core';
import { IonicPage, NavParams, ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';
import { PlaceNonMedOrderService } from '../../services/place-nonmed-order-service'

@IonicPage({
    name: 'favorites'
})

@Component({
	selector: 'favorites',
    templateUrl: 'favorites.html'
})

export class FavoritesPage {
    private patientId;
    private selectedItems;
    private servicesSubscription;
    private services;

	constructor(
        private globals: GlobalVars,
        private params: NavParams,
        private placeNonMedOrderService: PlaceNonMedOrderService,
        private modalCtrl: ModalController,
        private cd: ChangeDetectorRef
	) {
        this.selectedItems = [];
        this.patientId = this.params.get('patientId');
        this.servicesSubscription = this.placeNonMedOrderService.getFavorites().subscribe(data => {
            if (data) {
                this.services = data;
            }
        });
        this.placeNonMedOrderService.fetchFavorites();
    }

    onSelect(item) {
        if (item.selected) {
            this.selectedItems.push(item);
        } else {
            let idx = this.selectedItems.indexOf(item);
            this.selectedItems.splice(idx, 1);
        }

        if (!item.dirty) {
            item.dirty = true;
            item.loading = true;
            this.placeNonMedOrderService.fetchQueries(this.patientId, item);
            this.cd.detectChanges();
        }
    }

    ionViewWillUnload() {
        this.servicesSubscription && this.servicesSubscription.unsubscribe();
        this.servicesSubscription = undefined;
    }

    onCreateOrderClicked() {
		let orderNonMeds = this.modalCtrl.create('ConfirmNonMedOrderModal', {
            patientId: this.params.get('patientId'),
			orders: [{
                Services: this.selectedItems
            }],
            attendingPhysicianId: this.params.get('attendingPhysicianId')
        });
        
        orderNonMeds.onDidDismiss(data => {
            //restore original values
            if (data) {
                this.placeNonMedOrderService.getOriginalFavorites();
                this.selectedItems = [];
            }
        });

        orderNonMeds.present();
    }
}
