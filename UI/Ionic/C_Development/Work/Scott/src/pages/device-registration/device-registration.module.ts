import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DeviceRegistrationPage } from './device-registration';

@NgModule({
	declarations: [
		DeviceRegistrationPage
	],
	imports: [
		IonicPageModule.forChild(DeviceRegistrationPage)
	],
	exports: [
		DeviceRegistrationPage
	]
})

export class DeviceRegistrationPageModule {}
