import { IonicPageModule } from 'ionic-angular';
import { VitalsBoxesComponent } from './../../components/vitals-boxes/vitals-boxes';
import { NgModule } from '@angular/core';

@NgModule({
	declarations: [
		VitalsBoxesComponent
    ],
    imports:[
        IonicPageModule.forChild(VitalsBoxesComponent)
    ],
	exports: [
		VitalsBoxesComponent
	]
})
export class VitalsBoxesModule {}
