import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { LateResults } from './late-results';

@NgModule({
	declarations: [
        LateResults
	],
	imports: [
        IonicPageModule.forChild(LateResults),
	]
})

export class LateResultsModule {}
