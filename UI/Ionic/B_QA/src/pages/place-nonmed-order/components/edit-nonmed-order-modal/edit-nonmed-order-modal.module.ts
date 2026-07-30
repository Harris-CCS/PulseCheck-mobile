import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { EditNonMedOrderModal } from '../edit-nonmed-order-modal/edit-nonmed-order-modal';
import { NonMedComponentsModule } from '../../components/non-med-components.module';
import { PlaceNonMedOrderService } from '../../services/place-nonmed-order-service'

@NgModule({
	declarations: [
        EditNonMedOrderModal
	],
	imports: [
        IonicPageModule.forChild(EditNonMedOrderModal),
        NonMedComponentsModule
	],
	exports: [
		EditNonMedOrderModal
	],
	providers: [PlaceNonMedOrderService]
})

export class EditNonMedOrderModalModule {}
