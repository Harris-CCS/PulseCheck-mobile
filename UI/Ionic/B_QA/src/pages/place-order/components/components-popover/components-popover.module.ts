import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ComponentsPopover } from '../components-popover/components-popover';

@NgModule({
	declarations: [
		ComponentsPopover
	],
	imports: [
		IonicPageModule.forChild(ComponentsPopover)
	],
	exports: [
		ComponentsPopover
	]
})

export class ComponentsPopoverModule {}
