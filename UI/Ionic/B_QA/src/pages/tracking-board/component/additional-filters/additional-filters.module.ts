import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { AdditionalFilters } from './additional-filters';

@NgModule({
	declarations: [
		AdditionalFilters
	],
	imports: [
		IonicPageModule.forChild(AdditionalFilters)
	],
	exports: [
		AdditionalFilters
	]
})

export class AdditionalFiltersModule {}
