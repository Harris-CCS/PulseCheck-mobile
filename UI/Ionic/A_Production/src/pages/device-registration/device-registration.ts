import { Component } from '@angular/core';
import { IonicPage, NavController, LoadingController } from 'ionic-angular';
import { GlobalVars } from '../../shared/utils/globals';
import { DeviceRegistrationService } from '../../shared/services/device-registration-service';
import { ServerConfigurationService } from '../../shared/services/server-configuration-service';
 
@IonicPage()
@Component({
	selector: 'page-device-registration',
	templateUrl: 'device-registration.html'
})

export class DeviceRegistrationPage {
	private registrationCode;
	private friendlyName;
	
	constructor(
		private navCtrl: NavController, 
		private globals: GlobalVars,
		private deviceRegService: DeviceRegistrationService,
		private loadingCtrl: LoadingController,
		private serverConf: ServerConfigurationService
	) {}

	registerDevice() {
		let loader = this.loadingCtrl.create({
            content: this.globals.getLabel('registeringDevice'),
		});
		loader.present();
        
		this.deviceRegService.register(this.registrationCode, this.friendlyName).subscribe(result => {
			this.globals.setGlobal('isRegistered', true);
			loader.dismiss();
			this.globals.setGlobal('friendlyName', this.friendlyName);
			this.navCtrl.setRoot('LoginPage');
		}, error => {
			this.globals.setGlobal('isRegistered', false);
			loader.dismiss();
		});
	}

	onConfigureServer() {
		this.serverConf.show();
	}
}