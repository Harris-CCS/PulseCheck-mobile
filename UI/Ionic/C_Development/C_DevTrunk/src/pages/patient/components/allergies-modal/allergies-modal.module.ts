import { IonicPageModule } from 'ionic-angular';
import { AllergiesModalComponent } from './../../components/allergies-modal/allergies-modal';
import { NgModule } from '@angular/core';

@NgModule({
    declarations: [
        AllergiesModalComponent
    ],
    imports: [
        IonicPageModule.forChild(AllergiesModalComponent)
    ],
    exports: [
        AllergiesModalComponent
    ]
})
export class AllergiesModalModule { }
