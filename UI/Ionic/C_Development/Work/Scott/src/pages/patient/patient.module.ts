import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { PatientPage } from './patient';
import { PipesModule } from '../../shared/pipes/pipes.module';
import { SharedComponentsModule } from './../../shared/component/shared.components.module';
import { TabDetailsModule } from './tabs/tab-details/tab-details.module';
import { VitalsPageModule as TabVitalsModule} from './tabs/vitals/vitals.module';
import { PatientComponentsModule } from './components/components.module';
import { SuperTabsModule } from 'ionic2-super-tabs';

@NgModule({
	declarations: [
		PatientPage
	],
	imports: [
		IonicPageModule.forChild(PatientPage),
		PipesModule,
		SharedComponentsModule,
		TabDetailsModule,
		TabVitalsModule,
		PatientComponentsModule,
		SuperTabsModule
	]
})

export class PatientPageModule {}
