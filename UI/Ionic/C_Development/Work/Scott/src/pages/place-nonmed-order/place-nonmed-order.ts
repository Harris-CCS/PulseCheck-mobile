import { Component } from '@angular/core';
import { IonicPage, NavParams, ViewController } from 'ionic-angular';
import { GlobalVars } from '../../shared/utils/globals';
import { PlaceNonMedOrderService } from './services/place-nonmed-order-service';
import { SuperTabsController } from 'ionic2-super-tabs';
import { OrderService } from '../../shared/services/order-service';

@IonicPage({
    name: 'place-nonmed-order'
})

@Component({
	selector: 'page-place-nonmed-order',
	templateUrl: 'place-nonmed-order.html',
	providers: [
        PlaceNonMedOrderService,
        SuperTabsController
	]
})

export class PlaceNonMedOrderPage {
    private patientId;
    private patientName;
    private userId;
    private tabParams;
	private tabs;
	private ordersPlaced;
	private orderPlacedNotifierSubscr;

	constructor(
		public navParams: NavParams,
		private globals: GlobalVars,
        private viewCtrl: ViewController,
		private ordersService: OrderService
	) {
		this.tabs = {
			FAVORITES: 'favorites',
			GROUPS: 'non-med-groups',
			SEARCH: 'non-med-search'
		}
		this.patientId = this.navParams.get('patientId');
		this.patientName = this.navParams.get('patientName');
        this.userId = this.navParams.get('userId');
        this.tabParams = {
			patientId: this.patientId,
			attendingPhysicianId: this.navParams.get('attendingPhysicianId')
		}
		this.orderPlacedNotifierSubscr = this.ordersService.getOrderPlacedNotifier()
		.subscribe(data => {
			//remember that at least one order was placed
			this.ordersPlaced = true;
			this.orderPlacedNotifierSubscr.complete();
		}, error => {},
		() => {
			this._cleanObs();
		});
    }

	ionViewWillUnload() {
		this._cleanObs();
	}

	private _cleanObs() {
		this.orderPlacedNotifierSubscr && this.orderPlacedNotifierSubscr.unsubscribe();
		this.orderPlacedNotifierSubscr = undefined;
	}

	dismiss() {
		//when closed notify parent component that it needs to update
        this.viewCtrl.dismiss(this.ordersPlaced);
    }
}