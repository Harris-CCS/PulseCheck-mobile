import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SearchPage } from './search';
import { PlaceOrderComponentsModule } from "../../components/components.module"
import { SharedComponentsModule } from '../../../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		SearchPage
	],
	imports: [
		IonicPageModule.forChild(SearchPage),
		PlaceOrderComponentsModule,
		SharedComponentsModule
	]
})

export class SearchPageModule {}
