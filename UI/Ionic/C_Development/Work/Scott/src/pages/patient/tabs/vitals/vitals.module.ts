import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { VitalsPage } from './vitals';
import { VitalsGridModule } from './../../components/vitals-grid/vitals-grid.module';
import { PulseChartModule } from './../../components/pulse-chart/pulse-chart.module';
import { BloodChartModule } from './../../components/blood-chart/blood-chart.module';
import { PipesModule } from './../../../../shared/pipes/pipes.module';
import { PatientComponentsModule } from './../../components/components.module';

@NgModule({
    declarations: [
        VitalsPage,
    ],
    imports: [
        IonicPageModule.forChild(VitalsPage),
        VitalsGridModule,
        PulseChartModule,
        BloodChartModule,
        PipesModule,
        PatientComponentsModule
    ],
})
export class VitalsPageModule {}
