import { NgModule } from '@angular/core';
import { AdditionalFiltersModule } from './additional-filters/additional-filters.module'
import { TrackingBoardToolbar } from './toolbar/tracking-board-toolbar'
import { TrackingBoardList } from './list/tracking-board-list'
import { IonicModule }  from 'ionic-angular'
import { PipesModule } from '../../../shared/pipes/pipes.module';
import { SharedComponentsModule } from '../../../shared/component/shared.components.module';
import { DirectivesModule } from '../../../shared/directives/directives.module';
import { CriticalNotification } from './critical-notification/critical-notification';

@NgModule({
	declarations: [
		TrackingBoardToolbar,
		TrackingBoardList,
		CriticalNotification
	],
	imports: [
		IonicModule,
		PipesModule,
		SharedComponentsModule,
		AdditionalFiltersModule,
		DirectivesModule
	],
	exports: [
		TrackingBoardToolbar,
		TrackingBoardList,
		CriticalNotification
	]
})

export class ComponentsModule { }