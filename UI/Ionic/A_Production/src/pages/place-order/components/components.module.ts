import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { IonicModule } from 'ionic-angular';
import { DirectivesModule } from '../../../shared/directives/directives.module';

@NgModule({
	imports: [
		CommonModule,
		IonicModule,
		DirectivesModule
    ]
})

export class PlaceOrderComponentsModule {}
