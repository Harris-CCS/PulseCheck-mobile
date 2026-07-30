import { ViewController, LoadingController, NavParams } from 'ionic-angular';
import { GlobalVars } from '../../utils/globals';
import { OrderService } from '../../services/order-service';

export abstract class ConfirmOrder {
    private loader;
    protected orderingPhysicians;
    protected orderingOnlyPhysicians;
    //orderingPhysician & orderingOnlyPhysician are mutually exclusive
    protected orderingPhysician;
    protected orderingOnlyPhysician;

    constructor(
        protected globals: GlobalVars,
        protected ordersService: OrderService,
        protected viewCtrl: ViewController,
        protected loadingCtrl: LoadingController,
        protected params: NavParams
    ) {
        let userInfo = this.ordersService.getUserInfo()
        
        this.orderingPhysicians = this.ordersService.getOrderingPhysicianOptions();
        this.orderingOnlyPhysicians = this.ordersService.getOrderingOnlyPhysiciansOptions();
        this.orderingPhysician = userInfo.isDoctor ? userInfo.Id : this.params.get('attendingPhysicianId');
    }

    onOrderingChanged(option) {
        //reset orderingOnlyPhysician
        if (option && option.length) {
            this.orderingOnlyPhysician = null;
        }
    }

    onOrderingOnlyChanged(option) {
        //reset orderingPhysician
        if (option && option.length) {
            this.orderingPhysician = null;
        }
    }

    onCancelClicked() {
        this.dismiss(); 
    }

    onOkClicked() {
        //override in children
    }

    dismiss(data?) {
        //if we have data it means the order was successful, so notify the parent
        this.viewCtrl.dismiss(data);
    }

    protected _showLoader(message: string) {
        this.loader = this.loadingCtrl.create({
            content: message,
            spinner: 'crescent',
            cssClass: 'signal-complete'
        });
        
        this.loader.present();
    }

    protected _hideLoader() {
        this.loader.setContent(this.globals.getLabel('done'));
        this.loader.setSpinner('bubbles');

        setTimeout(() => {
            this.loader.dismiss();
            this.dismiss(true);
        }, 1000);
    }
}
