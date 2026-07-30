import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { LaboratoryPage } from './laboratory';
import { OrdersListModule } from './../../components/orders-list/orders-list.module';
import { PatientComponentsModule } from './../../components/components.module';

@NgModule({
	declarations: [
		LaboratoryPage
	],
	imports: [
		IonicPageModule.forChild(LaboratoryPage),
		OrdersListModule,
		PatientComponentsModule
	],
})

export class LaboratoryPageModule {}
