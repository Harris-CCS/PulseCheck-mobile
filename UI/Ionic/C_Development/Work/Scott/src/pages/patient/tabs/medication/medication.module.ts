import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { MedicationPage } from './medication';
import { OrdersListModule } from './../../components/orders-list/orders-list.module';
import { PatientComponentsModule } from './../../components/components.module';

@NgModule({
  declarations: [
    MedicationPage,
  ],
  imports: [
    IonicPageModule.forChild(MedicationPage),
    OrdersListModule,
    PatientComponentsModule
  ],
})
export class MedicationPageModule {}
