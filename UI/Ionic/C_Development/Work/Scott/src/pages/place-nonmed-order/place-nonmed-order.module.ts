import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { PlaceNonMedOrderPage } from './place-nonmed-order';
import { SuperTabsModule } from 'ionic2-super-tabs';

@NgModule({
	declarations: [
		PlaceNonMedOrderPage
	],
	imports: [
		IonicPageModule.forChild(PlaceNonMedOrderPage),
		SuperTabsModule
	]
})

export class PlaceNonMedOrderPageModule {}
