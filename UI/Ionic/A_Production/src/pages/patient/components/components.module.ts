import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { IonicModule } from 'ionic-angular';
import { PatientToolbarComponent } from './patient-toolbar/patient-toolbar';
import { PipesModule } from './../../../shared/pipes/pipes.module';
import { SharedComponentsModule } from './../../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		PatientToolbarComponent
	],
	imports: [
		CommonModule,
		IonicModule,
		PipesModule,
		SharedComponentsModule
	],
	exports: [
		PatientToolbarComponent
	]
})
export class PatientComponentsModule {}
