import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { EditOrderModal } from '../edit-order-modal/edit-order-modal';

@NgModule({
	declarations: [
		EditOrderModal
	],
	imports: [
		IonicPageModule.forChild(EditOrderModal)
	],
	exports: [
		EditOrderModal
	]
})

export class EditOrderModalModule {}
