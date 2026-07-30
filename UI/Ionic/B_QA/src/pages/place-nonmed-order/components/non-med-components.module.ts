import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { IonicModule } from 'ionic-angular';
import { ServicesListComponent } from './services-list/services-list';
import { QuestionnaireComponent } from './questionnaire/questionnaire';
import { DirectivesModule } from '../../../shared/directives/directives.module';

@NgModule({
	declarations: [
        ServicesListComponent,
        QuestionnaireComponent
	],
	imports: [
		CommonModule,
		IonicModule,
        DirectivesModule
	],
	exports: [
		ServicesListComponent,
        QuestionnaireComponent
	]
})

export class NonMedComponentsModule {}