import { IonicPageModule } from 'ionic-angular';
import { VitalsGridComponent } from './../../components/vitals-grid/vitals-grid';
import { NgModule } from '@angular/core';
import { PipesModule } from './../../../../shared/pipes/pipes.module';

@NgModule({
	declarations: [
		VitalsGridComponent
    ],
    imports:[
		IonicPageModule.forChild(VitalsGridComponent),
		PipesModule
    ],
	exports: [
		VitalsGridComponent
	]
})
export class VitalsGridModule {}
