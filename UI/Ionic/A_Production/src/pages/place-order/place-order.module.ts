import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { PlaceOrderPage } from './place-order';
import { SuperTabsModule } from 'ionic2-super-tabs';

@NgModule({
	declarations: [
		PlaceOrderPage
	],
	imports: [
		IonicPageModule.forChild(PlaceOrderPage),
		SuperTabsModule
	]
})

export class PlaceOrderPageModule {}
