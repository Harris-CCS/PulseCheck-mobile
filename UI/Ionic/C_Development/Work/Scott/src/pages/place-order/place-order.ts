import { Component } from '@angular/core';
import { IonicPage, NavParams, ViewController } from 'ionic-angular';
import { OrderService } from '../../shared/services/order-service';
import { SuperTabsController } from 'ionic2-super-tabs';
import { GlobalVars } from '../../shared/utils/globals';
import { PlaceOrderService } from './services/place-order-service';

@IonicPage({
    name: 'place-order'
})

@Component({
	selector: 'page-place-order',
	templateUrl: 'place-order.html',
	providers: [
		SuperTabsController,
		PlaceOrderService
	]
})

export class PlaceOrderPage {
	private patientId;
	private patientName;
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
			QUICK_LIST: 'quickList',
			MOST_USED: 'mostUsed',
			GROUPS: 'groups',
			SEARCH: 'search'
		}
		this.patientId = this.navParams.get('patientId');
		this.patientName = this.navParams.get('patientName');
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
