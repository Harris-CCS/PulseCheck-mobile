import { IonicPageModule } from 'ionic-angular';
import { OrdersListComponent } from './orders-list';
import { NgModule } from '@angular/core';
import { DirectivesModule } from '../../../../shared/directives/directives.module';

@NgModule({
	declarations: [
		OrdersListComponent
    ],
    imports:[
        IonicPageModule.forChild(OrdersListComponent),
        DirectivesModule
    ],
	exports: [
		OrdersListComponent
	]
})

export class OrdersListModule {}
