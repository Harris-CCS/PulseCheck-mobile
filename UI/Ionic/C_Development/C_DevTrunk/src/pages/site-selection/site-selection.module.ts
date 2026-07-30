import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SiteSelectionPage } from './site-selection';
import { SharedComponentsModule } from './../../shared/component/shared.components.module';

@NgModule({
  declarations: [
    SiteSelectionPage,
  ],
  imports: [
    IonicPageModule.forChild(SiteSelectionPage),
    SharedComponentsModule
  ]
})

export class SiteSelectionPageModule {}
