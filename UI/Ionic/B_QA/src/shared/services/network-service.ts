import { Injectable } from '@angular/core';
import { AlertController } from 'ionic-angular';
import { Network } from '@ionic-native/network';
import { GlobalVars } from '../utils/globals';

@Injectable()
export class NetworkCheckService {
    private prompt;
    private isVisible: boolean = false;

    constructor(
        private alertCtrl: AlertController,
        private globals: GlobalVars,
        private network: Network
    ) { }

    show() {
        if(!this.isVisible){
            this.isVisible = true;
            this.prompt = this.alertCtrl.create({
                title: this.globals.getLabel('networkError'),
                message: this.globals.getLabel('noNetworkMessage'),
                enableBackdropDismiss: false
            });
            this.prompt.present();
        }
    }

    hide(){
        this.isVisible = false;
        this.prompt && this.prompt.dismiss();
        this.prompt = undefined;
    }

    isConnected() {
        return !(this.network.type === 'none');
    }

    onConnect(){
        return this.network.onConnect();
    }

    onDisconnect(){
        return this.network.onDisconnect();
    }
}
