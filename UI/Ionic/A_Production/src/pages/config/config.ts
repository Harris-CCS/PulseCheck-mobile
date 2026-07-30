import { Component } from '@angular/core';
import { IonicPage, NavController, ModalController, ViewController, NavParams } from 'ionic-angular';
import { SettingsService } from '../../shared/services/settings-service';
import { ServerConfigurationService } from '../../shared/services/server-configuration-service';
import { PinDialog } from '../../shared/component/pin-dialog/pin-dialog';
import { FingerprintAIO } from '@ionic-native/fingerprint-aio';
import { GlobalVars } from '../../shared/utils/globals';

@IonicPage()
@Component({
    selector: 'page-config',
    templateUrl: 'config.html',
    providers: [FingerprintAIO]
})

export class ConfigPage {
    private pinRegistered: boolean; //states if we have a pin
    private fingerprintAvailable: boolean; //states if device has fingerprint capability
    private hasFingerprint: boolean; //fingerprint check is on/of
    private editMode: boolean; //setup phase or not
    private currentServerURL: string;
    private friendlyName;

    constructor(
        public navCtrl: NavController,
        private settingsService: SettingsService,
        private faio: FingerprintAIO,
        private modalCtrl: ModalController,
        private viewCtrl: ViewController,
        private params: NavParams,
        private serverConf: ServerConfigurationService,
        private globals: GlobalVars
    ) {
        //setup initial values
        this.pinRegistered = this.settingsService.isConfigured();
        this.hasFingerprint = this.settingsService.getFingerprint();
        this.editMode = this.params.get('editMode');
        this.currentServerURL = serverConf.get();
        this.friendlyName = this.globals.getGlobal('friendlyName');
    }

	ionViewWillEnter() {
		//check this only on mobile
		//if ot tries this on desktop it will crash because cordova is not available
		this.globals.getGlobal('isMobile') && this.faio.isAvailable().then(result => {
			this.fingerprintAvailable = true;
		}).catch(err => {
			console.log("Biometrics NOT found", err);
			this.fingerprintAvailable = false;
		});
	}

    onContinue() {
        //continue to site selection if part of setup phase
        this.navCtrl.setRoot('SiteSelectionPage');
    }

    onPinClicked() {
        let pinDialog = this.modalCtrl.create(PinDialog, {
            setup: true,
            enableCancel: true
        }, {
            enableBackdropDismiss: false,
            cssClass: 'pin-dialog'
        });

        pinDialog.onDidDismiss(data => {
            if (data) {
                this.pinRegistered = true;
            }
        });

        pinDialog.present();
    }

    onURLClicked() {
        this.serverConf.show().subscribe(data => {
            this.currentServerURL = data;
        });
    }

    toggleFingerprint() {
        //store fingerprint toggle
        this.settingsService.setFingerprint(this.hasFingerprint);
    }

    dismiss() {
        this.viewCtrl.dismiss();
    }
}
