import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ReceivedResults } from './received-results';
import { DirectivesModule } from '../../../../directives/directives.module'

@NgModule({
	declarations: [
        ReceivedResults
	],
	imports: [
        IonicPageModule.forChild(ReceivedResults),
        DirectivesModule
	]
})

export class ReceivedResultsModule {}
