import { IonicPageModule } from 'ionic-angular';
import { HistoryModalComponent } from './../../components/history-modal/history-modal';
import { NgModule } from '@angular/core';

@NgModule({
	declarations: [
		HistoryModalComponent
    ],
    imports:[
        IonicPageModule.forChild(HistoryModalComponent)
    ],
	exports: [
		HistoryModalComponent
	]
})
export class HistoryComponentModule {}
