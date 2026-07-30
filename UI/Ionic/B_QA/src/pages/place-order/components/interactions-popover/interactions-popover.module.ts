import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { InteractionsPopover } from '../interactions-popover/interactions-popover';

@NgModule({
	declarations: [
		InteractionsPopover
	],
	imports: [
		IonicPageModule.forChild(InteractionsPopover)
	],
	exports: [
		InteractionsPopover
	]
})

export class InteractionsPopoverModule {}
