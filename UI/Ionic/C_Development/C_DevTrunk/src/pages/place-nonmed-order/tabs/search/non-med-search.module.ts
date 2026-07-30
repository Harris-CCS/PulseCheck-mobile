import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { NonMedSearchPage } from './non-med-search';
import { SharedComponentsModule } from '../../../../shared/component/shared.components.module';

@NgModule({
	declarations: [
		NonMedSearchPage
	],
	imports: [
		IonicPageModule.forChild(NonMedSearchPage),
		SharedComponentsModule
	]
})

export class NonMedSearchPageModule {}
