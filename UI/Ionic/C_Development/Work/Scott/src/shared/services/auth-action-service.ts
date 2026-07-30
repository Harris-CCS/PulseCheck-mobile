import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../../shared/providers/pulse-http-client/pulse-http-client';
import { PinDialog } from '../component/pin-dialog/pin-dialog';
import { FingerprintAIO } from '@ionic-native/fingerprint-aio';
import { ModalController, AlertController } from 'ionic-angular';
import { GlobalVars } from '../utils/globals';
import { SettingsService } from '../services/settings-service';

@Injectable()
export class AuthenticateActionService {
	constructor(
        private requestProvider: PulseHttpClientProvider,
        private faio: FingerprintAIO,
        private modalCtrl: ModalController,
        protected globals: GlobalVars,
        private settingsService: SettingsService,
        private alertCtrl: AlertController
	) {}

    authenticate(biometrics, pin, both, callback) {
        if (both || biometrics) {
            this.verifyFingerPrint(pin, both, callback);
            return;
        }

        if (pin) {
            this.verifyPin(callback);
            return;
        }

        callback();
    }

    private verifyPin(callback) {
        let pinDialog = this.modalCtrl.create(PinDialog, {
            enableCancel: true
        }, {
            enableBackdropDismiss: false,
            cssClass: 'pin-dialog'
        });

        pinDialog.onDidDismiss(data => {
            if (!data) {
                return;
            }

            //pin is ok
            callback();
        });

        pinDialog.present();
    }

    private verifyFingerPrint(pin, both, callback) {
        if (!this.globals.getGlobal('isMobile')) {
            callback();
        }

        //can auth by both methods, but biometrics is disabled
        if (!both && pin && !this.settingsService.getFingerprint()) {
            this.verifyPin(callback);
            return;
        }

        //check if fingerprint auth is available
        this.faio.isAvailable().then(result => {
            //fingerprint auth available
            this.faio.show({
                clientId: 'PulseCheck',
                clientSecret: this.settingsService.getUser(), //Only necessary for Android
                disableBackup: true,  //Only for Android(optional)
                localizedFallbackTitle: "Use PIN code", //Only for iOS
                localizedReason: "Please authenticate" //Only for iOS
            }).then((result: any) => {
                //auth success
                if (both) {
                    //need also pin auth
                    this.verifyPin(callback);
                } else {
                    //all ok
                    callback();
                }
            }).catch(err => {
                if (!both && pin && (err.indexOf('Canceled by user') > -1
                    || (typeof err == 'string' && err.toLowerCase() == 'cancelled'))) {
                    this.verifyPin(callback);
                }
            });
        }).catch(err => {
            if (!both && pin) {
                //fallback to pin
                this.verifyPin(callback);
            } else {
                //biometrics is mandatory
                this.alertCtrl.create({
                    title: this.globals.getLabel('fingerprintIdRequired'),
                    subTitle: this.globals.getLabel('setupFingerprint'),
                    buttons: ['Dismiss']
                }).present()
            }
        });
    }
}
