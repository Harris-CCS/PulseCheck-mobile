import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { FavoritesPage } from './favorites';
import { SharedComponentsModule } from '../../../../shared/component/shared.components.module';
import { NonMedComponentsModule } from '../../components/non-med-components.module';

@NgModule({
	declarations: [
		FavoritesPage
	],
	imports: [
		IonicPageModule.forChild(FavoritesPage),
		SharedComponentsModule,
		NonMedComponentsModule
	]
})

export class FavoritesPageModule {}
