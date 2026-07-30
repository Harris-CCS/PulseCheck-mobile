import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';

@Component({
    selector: 'critical-notification',
    templateUrl: 'critical-notification.html'
})

export class CriticalNotification {
    private message:string;
    private visible;
    private onHideCallback;

    constructor(
        private params: NavParams,
        private globals: GlobalVars
    ) {
        this.message = this.params.get('message');
    }

    isVisible() {
        return this.visible;
    }

    show() {
        this.visible = true;
    }

    hide(info?) {
        this.visible = false;
        this.onHideCallback && this.onHideCallback(info);
    }

    setMessage(message) {
        this.message = message;
    }

    onHide(callback) {
        this.onHideCallback = callback;
    }

    onView() {
        this.hide(true);
    }
}
