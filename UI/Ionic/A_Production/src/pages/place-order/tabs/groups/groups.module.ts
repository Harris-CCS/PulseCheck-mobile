import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { GroupsPage } from './groups';
import { PlaceOrderComponentsModule } from "../../components/components.module";
import { SharedComponentsModule } from '../../../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		GroupsPage
	],
	imports: [
		IonicPageModule.forChild(GroupsPage),
		PlaceOrderComponentsModule,
		SharedComponentsModule
	]
})

export class GroupsPageModule {}
