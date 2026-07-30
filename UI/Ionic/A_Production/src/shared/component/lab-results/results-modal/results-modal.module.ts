import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { LabResultsModal } from './results-modal';
import { SuperTabsModule } from 'ionic2-super-tabs';

@NgModule({
	declarations: [
		LabResultsModal
	],
	imports: [
		IonicPageModule.forChild(LabResultsModal),
		SuperTabsModule
	]
})

export class LabResultsModalModule {}
