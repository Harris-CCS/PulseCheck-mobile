import { Component } from '@angular/core';
import { NavParams, ViewController, IonicPage, LoadingController } from 'ionic-angular';
import { PlaceOrderService } from '../../services/place-order-service';
import { ConfirmOrder } from '../../../../shared/component/confirm-order/confirm-order'
import { GlobalVars } from '../../../../shared/utils/globals';
import { OrderService } from '../../../../shared/services/order-service';
import { AuthenticateActionService } from '../../../../shared/services/auth-action-service';

@IonicPage()
@Component({
    selector: 'confirm-order-modal',
    templateUrl: 'confirm-order-modal.html',
    providers: [PlaceOrderService]
})

export class ConfirmOrderModal extends ConfirmOrder {
    private notes;
    private serviceOptions;
    private selectedServiceOptions;

    constructor(
        private placeOrderService: PlaceOrderService,
        private authActionService: AuthenticateActionService,
        protected globals: GlobalVars,
        protected ordersService: OrderService,
        protected viewCtrl: ViewController,
        protected loadingCtrl: LoadingController,
        protected params: NavParams,
    ) {
        super(globals, ordersService, viewCtrl, loadingCtrl, params);
        this.selectedServiceOptions = [];
        this.serviceOptions = this._copyServiceOptions(this.ordersService.getServiceOptions());
    }

    onSelect(option) {
        //toggle service options
        if (option.selected) {
            this.selectedServiceOptions.push(option.Text);
        } else {
            let idx = this.selectedServiceOptions.indexOf(option.Text);
            (idx > -1) && this.selectedServiceOptions.splice(idx, 1);
        }
    }

    onOkClicked() {
        //check if the user need authentication before placing
        this.authenticate();
    }

    placeOrder(authType) {
        this._showLoader(this.globals.getLabel('placingOrder'));
        this.placeOrderService.placeMedOrder({
            Type: this.params.get('type') || "",
            OrderingPhysician: parseInt(this.orderingPhysician || this.orderingOnlyPhysician, 10),
            Notes: this.notes,
            AuthType: authType || "",
            MedOrders: this.params.get('medications'),
            ServiceOptions: this.selectedServiceOptions
        }, this.params.get('patientId')).subscribe(data => {
            this._hideLoader();
            //notify main med order page that an order was placed succesfully
            this.ordersService.getOrderPlacedNotifier().next(true);
        }, error => {
            this._hideLoader();
        });
    }

    authenticate() {
        let authType = this.ordersService.getAuthType();
        let pin = false;
        let fingerprint = false;
        let both = false;

        if (authType == 'B') {
            //needs biometrics auth
            fingerprint = true;
        }

        if (authType == 'P') {
            //needs pin auth
            pin = true;
        }

        if (authType == 'O' || authType == 'A') {
            //needs at least one
            pin = true;
            fingerprint = true;

            //needs both
            (authType == 'A') && (both = true);
        }
        
        this.authActionService.authenticate(fingerprint, pin, both, () => {
            this.placeOrder(authType);
        });
    }

    private _copyServiceOptions(serviceOpts) {
        //work with a copy, so we can restore original data when needed
        let serviceOptsCopy = [];

        for (let i=0; i<serviceOpts.length; i++) {
            serviceOptsCopy.push(Object.assign({}, serviceOpts[i]));
        }

        return serviceOptsCopy;
    }
}
