import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { TrackingBoardPage } from './tracking-board';
import { ComponentsModule } from './component/components.module'
import { SharedComponentsModule } from '../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		TrackingBoardPage
	],
	imports: [
		ComponentsModule,
		SharedComponentsModule,
		IonicPageModule.forChild(TrackingBoardPage)
	],
	exports: [
		TrackingBoardPage
	]
})

export class TrackingBoardPageModule {}
