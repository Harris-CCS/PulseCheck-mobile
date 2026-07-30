import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { QuickListPage } from './quickList';
import { PlaceOrderComponentsModule } from "../../components/components.module";
import { SharedComponentsModule } from '../../../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		QuickListPage
	],
	imports: [
		IonicPageModule.forChild(QuickListPage),
		PlaceOrderComponentsModule,
		SharedComponentsModule
	]
})

export class QuickListPageModule {}
