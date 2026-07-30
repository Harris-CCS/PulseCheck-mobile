import { Component } from '@angular/core';
import { NavParams, ViewController, IonicPage, LoadingController } from 'ionic-angular';
import { PlaceNonMedOrderService } from '../../services/place-nonmed-order-service';
import { ConfirmOrder } from '../../../../shared/component/confirm-order/confirm-order'
import { GlobalVars } from '../../../../shared/utils/globals';
import { OrderService } from '../../../../shared/services/order-service';

@IonicPage()
@Component({
    selector: 'confirm-nonmed-modal',
    templateUrl: 'confirm-nonmed-modal.html',
    providers: [PlaceNonMedOrderService],
})

export class ConfirmNonMedOrderModal extends ConfirmOrder {
    constructor(
        private placeNonMedOrderService: PlaceNonMedOrderService,
        protected globals: GlobalVars,
        protected ordersService: OrderService,
        protected viewCtrl: ViewController,
        protected loadingCtrl: LoadingController,
        protected params: NavParams
    ) {
        super(globals, ordersService, viewCtrl, loadingCtrl, params);
    }

    onOkClicked() {
        this._showLoader(this.globals.getLabel('placingOrder'));
        this.placeNonMedOrderService.placeNonMedOrder(
            this.params.get('orders'),
            this.orderingPhysician || this.orderingOnlyPhysician,
            this.params.get('patientId')
        ).subscribe(result => {
            this._hideLoader();
            //notify main non med order page that an order was placed succesfully
            this.ordersService.getOrderPlacedNotifier().next(true);
        }, error => {
            this._hideLoader();
        });
    }
}
