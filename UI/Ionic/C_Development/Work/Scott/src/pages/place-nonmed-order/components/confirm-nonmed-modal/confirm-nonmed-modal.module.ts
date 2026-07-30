import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ConfirmNonMedOrderModal } from '../confirm-nonmed-modal/confirm-nonmed-modal';

@NgModule({
	declarations: [
		ConfirmNonMedOrderModal
	],
	imports: [
		IonicPageModule.forChild(ConfirmNonMedOrderModal)
	],
	exports: [
		ConfirmNonMedOrderModal
	]
})

export class ConfirmNonMedOrderModalModule {}
