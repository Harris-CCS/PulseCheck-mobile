import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { NonMedGroupsPage } from './non-med-groups';
import { SharedComponentsModule } from '../../../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		NonMedGroupsPage
	],
	imports: [
		IonicPageModule.forChild(NonMedGroupsPage),
		SharedComponentsModule
	]
})

export class NonMedGroupsPageModule {}
