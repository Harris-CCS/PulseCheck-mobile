import { IonicPageModule } from 'ionic-angular';
import { BloodChartComponent } from './../../components/blood-chart/blood-chart';
import { NgModule } from '@angular/core';


@NgModule({
	declarations: [
        BloodChartComponent
    ],
    imports:[
        IonicPageModule.forChild(BloodChartComponent)
    ],
	exports: [
        BloodChartComponent
	]
})
export class BloodChartModule {}
