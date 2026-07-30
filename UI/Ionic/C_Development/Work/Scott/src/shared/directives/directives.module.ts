import { NgModule } from '@angular/core';
import { IonicModule }  from 'ionic-angular';
import { CollapsibleDirective } from './collapsible/collapsible';
import { CollapsibleListDirective } from './collapsible-list/collapsible-list';
import { SimpleNgFor } from './simpleNgFor/simple_ngfor.directive';

@NgModule({
	declarations: [
		CollapsibleDirective,
		SimpleNgFor,
		CollapsibleListDirective
	],
	imports: [
		IonicModule
	],
	exports: [
		CollapsibleDirective,
		SimpleNgFor,
		CollapsibleListDirective
	]
})

export class DirectivesModule {}