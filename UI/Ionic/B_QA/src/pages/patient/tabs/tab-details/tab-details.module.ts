import { PatientComponentsModule } from './../../components/components.module';
import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { TabDetails } from './tab-details';
import { SharedComponentsModule } from './../../../../shared/component/shared.components.module';
import { HistoryComponentModule } from './../../components/history-modal/history-modal.module';
import { PatientCommentsModule } from './../../components/patient-comments/patient-comments.module';
import { AddCommentModalModule } from './../../components/add-comment-modal/add-comment-modal.module';
import { AllergiesModalModule } from './../../components/allergies-modal/allergies-modal.module';

@NgModule({
  declarations: [
    TabDetails,
  ],
  imports: [
    IonicPageModule.forChild(TabDetails),
    SharedComponentsModule,
    PatientComponentsModule,
    HistoryComponentModule,
    PatientCommentsModule,
    AddCommentModalModule,
    AllergiesModalModule
  ]
})
export class TabDetailsModule {}
