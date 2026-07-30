import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { XrayPage } from './xray';
import { OrdersListModule } from './../../components/orders-list/orders-list.module';
import { PatientComponentsModule } from './../../components/components.module';

@NgModule({
	declarations: [
		XrayPage
	],
	imports: [
		IonicPageModule.forChild(XrayPage),
		OrdersListModule,
		PatientComponentsModule
	],
})

export class XrayPageModule {}
