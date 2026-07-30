import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ConfirmOrderModal } from '../confirm-order-modal/confirm-order-modal';
import { FingerprintAIO } from '@ionic-native/fingerprint-aio';

@NgModule({
	declarations: [
		ConfirmOrderModal
	],
	imports: [
		IonicPageModule.forChild(ConfirmOrderModal)
	],
	exports: [
		ConfirmOrderModal
	],
	providers: [
		FingerprintAIO
	]
})

export class ConfirmOrderModalModule {}
