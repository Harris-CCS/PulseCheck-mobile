import { Component } from '@angular/core';
import { ModalController, App } from 'ionic-angular';
import { PinDialog } from '../../../shared/component/pin-dialog/pin-dialog';
import { FingerprintAIO } from '@ionic-native/fingerprint-aio';
import { SettingsService } from '../../../shared/services/settings-service';
import { GlobalVars } from './../../utils/globals';

@Component({
  selector: 'lock-screen',
  templateUrl: 'lock.html'
})

export class LockScreen {
    private locked:boolean = false;
    private pinDialog;
    private nextRootPage: string;

    constructor(
        public faio: FingerprintAIO,
        private settingsService: SettingsService,
        private modalCtrl: ModalController,
        private globals: GlobalVars,
        public appCtrl: App
    ) {}

    lock() {
        //blur content when locked
        document.querySelector("ion-app.app-root").className += ' blur';
        this.globals.setGlobal('isPaused', true);
        this.locked = true;
        this.settingsService.getFingerprint() ?  this.verifyFingerPrint() : this.verifyPin();
    }

    unlock() {
        let appRoot = document.querySelector("ion-app.app-root");

        appRoot.className = appRoot.className.replace('blur', "");
        this.pinDialog && this.pinDialog.dismiss();
        this.locked = false;
        this.globals.setGlobal('isPaused', false);
        
        if (this.nextRootPage) {
            let rootNav = this.appCtrl.getRootNav();
            rootNav.setRoot(this.nextRootPage);
            this.setNextRootPage(undefined);
        }
    }

    isLocked() {
        return this.locked;
    }

    setNextRootPage(page){
        this.nextRootPage = page;
    }

    private verifyPin() {
        this.pinDialog = this.modalCtrl.create(PinDialog, {}, {
            enableBackdropDismiss: false,
            cssClass: 'pin-dialog'
        });

        this.pinDialog.onDidDismiss(data => {
            this.pinDialog = undefined;
            this.unlock();
        });

        this.pinDialog.present();
    }

    private verifyFingerPrint() {
        this.faio.show({
            clientId: 'PulseCheck',
            clientSecret: this.settingsService.getUser(), //Only necessary for Android
            disableBackup: true,  //Only for Android(optional)
            localizedFallbackTitle: "Use PIN code", //Only for iOS - mandatory
            localizedReason: "Please authenticate" //Only for iOS - mandatory
        }).then((result: any) => {
            this.unlock(); // result && result.withFingerprint - deprecated
        }).catch((error: any) => {
			this.verifyPin(); //(error == 'Cancelled') - deprecated
        });
    }
}
