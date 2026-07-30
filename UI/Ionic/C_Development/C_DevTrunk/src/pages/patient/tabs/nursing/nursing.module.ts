import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { NursingPage } from './nursing';
import { OrdersListModule } from './../../components/orders-list/orders-list.module';
import { PatientComponentsModule } from './../../components/components.module';

@NgModule({
	declarations: [
		NursingPage
	],
	imports: [
		IonicPageModule.forChild(NursingPage),
		OrdersListModule,
		PatientComponentsModule
	],
})

export class NursingPageModule {}
