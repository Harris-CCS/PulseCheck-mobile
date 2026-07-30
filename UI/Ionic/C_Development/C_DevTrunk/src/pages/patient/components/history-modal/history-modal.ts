import { Component } from '@angular/core';
import { NavParams, ViewController, IonicPage } from 'ionic-angular';

@IonicPage()
@Component({
    selector: 'history-modal',
    templateUrl: 'history-modal.html'
})
export class HistoryModalComponent {
    private patient;
    private history_items : any;

    constructor(
        private viewCtrl: ViewController,
        private nparams: NavParams
    ) {
        this.patient = nparams.get('patient');
        this.history_items = this.reverse(nparams.get('encounters'));
    }

    reverse(items) {
        return items.slice().reverse();
    }

    onShiftOrder() {
        this.history_items = this.reverse(this.history_items);
    }
  
    dismiss() {
        this.viewCtrl.dismiss();
    }
}
