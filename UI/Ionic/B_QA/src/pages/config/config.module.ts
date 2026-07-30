import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ConfigPage } from './config';
import { SharedComponentsModule } from '../../shared/component/shared.components.module';

@NgModule({
  declarations: [
    ConfigPage
  ],
  imports: [
    IonicPageModule.forChild(ConfigPage),
    SharedComponentsModule
  ]
})
export class ConfigPageModule {}
