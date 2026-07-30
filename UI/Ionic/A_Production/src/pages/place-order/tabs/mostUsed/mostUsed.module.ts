import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { MostUsedPage } from './mostUsed';
import { PlaceOrderComponentsModule } from "../../components/components.module";
import { SharedComponentsModule } from '../../../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		MostUsedPage
	],
	imports: [
		IonicPageModule.forChild(MostUsedPage),
		PlaceOrderComponentsModule,
		SharedComponentsModule
    ]
})

export class MostUsedPageModule {}
