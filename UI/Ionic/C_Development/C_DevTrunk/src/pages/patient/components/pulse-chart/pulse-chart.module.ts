import { IonicPageModule } from 'ionic-angular';
import { PulseChartComponent } from './../../components/pulse-chart/pulse-chart';
import { NgModule } from '@angular/core';


@NgModule({
	declarations: [
		PulseChartComponent
    ],
    imports:[
		IonicPageModule.forChild(PulseChartComponent)
    ],
	exports: [
		PulseChartComponent
	]
})
export class PulseChartModule {}
