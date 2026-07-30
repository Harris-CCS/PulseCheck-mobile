import { IonicPageModule } from 'ionic-angular';
import { PatientCommentsComponent } from './patient-comments';
import { NgModule } from '@angular/core';

@NgModule({
	declarations: [
		PatientCommentsComponent
    ],
    imports:[
        IonicPageModule.forChild(PatientCommentsComponent)
    ],
	exports: [
		PatientCommentsComponent
	]
})
export class PatientCommentsModule {}
