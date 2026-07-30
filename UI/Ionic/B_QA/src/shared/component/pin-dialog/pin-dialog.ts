import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { AuthenticationService } from '../../../shared/services/authentication-service';
import { SettingsService } from '../../../shared/services/settings-service';
import { GlobalVars } from '../../utils/globals';

@Component({
    selector: 'pin-dialog',
    templateUrl: 'pin-dialog.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class PinDialog {
    private setup: boolean;
    private pinCode: string;
    private attempts: number;
    private numbers: Array<number>;
    private enableCancel;
    private pinMask;
    private checkOnly;

    constructor (
        private _viewCtrl: ViewController,
        private _authService: AuthenticationService,
        private settingsService: SettingsService,
        private _params: NavParams,
        private cd: ChangeDetectorRef,
        private globals: GlobalVars
    ) {
        this.numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
        this.pinCode = '';
        this.pinMask = ''
        this.setup = this._params.get('setup');
        this.enableCancel = this._params.get('enableCancel');
        this.checkOnly = this._params.get('checkOnly');
        this.attempts = 3;
    }

    onNumberClicked(nr) {
        if (this.pinCode.length < 4) {
            this.pinCode += nr;
            this.pinMask += '•';

            if (this.pinCode.length == 4 && !this.setup) {
                if (this.pinCode == this.settingsService.getPin()) {
                    this.dismiss();
                } else {
                    if (!this.checkOnly) {
                        this.attempts--;
                        
                        if (!this.attempts) {
                            this._viewCtrl.dismiss().then(() => {
                                this._authService.logout();
                            });
                        }
                    }
                }
            }
            
            this.cd.detectChanges();
        }
    }

    onOkClicked() {
        this.settingsService.setPin(this.pinCode);
        this.dismiss();
    }

    onDeleteClicked() {
        this.pinCode = this.pinCode.slice(0, -1);
        this.pinMask = this.pinMask.slice(0, -1);
        this.cd.detectChanges();
    }

    onCancelClicked() {
        this._viewCtrl.dismiss();
    }

    dismiss() {
        this._viewCtrl.dismiss(this.pinCode);
    }
}
