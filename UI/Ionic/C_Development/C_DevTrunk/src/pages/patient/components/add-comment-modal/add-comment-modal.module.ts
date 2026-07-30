import { IonicPageModule } from 'ionic-angular';
import { AddCommentModalComponent } from './../../components/add-comment-modal/add-comment-modal';
import { NgModule } from '@angular/core';

@NgModule({
	declarations: [
		AddCommentModalComponent
    ],
    imports:[
        IonicPageModule.forChild(AddCommentModalComponent)
    ],
	exports: [
		AddCommentModalComponent
	]
})
export class AddCommentModalModule {}
