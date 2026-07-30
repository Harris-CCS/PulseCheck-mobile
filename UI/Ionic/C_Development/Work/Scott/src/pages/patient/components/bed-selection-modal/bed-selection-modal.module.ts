import { IonicPageModule } from 'ionic-angular';
import { BedSelectionModalComponent } from './bed-selection-modal';
import { NgModule } from '@angular/core';

@NgModule({
	declarations: [
		BedSelectionModalComponent
    ],
    imports:[
        IonicPageModule.forChild(BedSelectionModalComponent)
    ],
	exports: [
		BedSelectionModalComponent
	]
})
export class BedSelectionModalModule {}
