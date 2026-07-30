import { Component } from '@angular/core';
import { NavParams, IonicPage, ViewController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';

@IonicPage()
@Component({
    selector: 'components-popover',
    templateUrl: 'components-popover.html'
})

export class ComponentsPopover {
    private order;

    constructor(
        private params: NavParams,
        private viewCtrl: ViewController,
        private globals: GlobalVars
    ) {
        this.order = this.params.get('order');
    }

    close() {
        this.viewCtrl.dismiss();
    }
}
