import { Component, Input, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from 'ionic-angular';
import { PatientDetailsService } from './../../services/patient-details.service';
import { GlobalVars } from './../../../../shared/utils/globals';

@Component({
    selector: 'patient-comments',
    templateUrl: 'patient-comments.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        PatientDetailsService
    ]
})
export class PatientCommentsComponent {

    @Input() patientDetails;
    @Input() predefinedComments;
    @Output() realoadComments = new EventEmitter<any>();

    private deleteCommentId;
    private deleteCommentSub;

    constructor(
        private patientService: PatientDetailsService, 
        private modalCtrl: ModalController,
        public globals: GlobalVars) {
    }

    onAddComment(event){
        let addCommentModal = this.modalCtrl.create('AddCommentModalComponent', {
            "patient": this.patientDetails,
            "predefinedComments": this.predefinedComments
        });
        addCommentModal.onDidDismiss(data=>{
            if(data && data.reload){
                this.loadComments();
            }
        });
        addCommentModal.present();
    }

    loadComments(){
        this.realoadComments.emit();
    }

    deleteComment(commentId){
        if (this.deleteCommentId == commentId){
            return;
        }
        this.deleteCommentId = commentId;
        this.deleteCommentSub = this.patientService.deleteComment(this.patientDetails.Ibex, commentId).subscribe(data => {
            this.loadComments();
            this.deleteCommentId = undefined;
        });
    }

    move(event) {
        event.stopPropagation();
    }

    ngOnDestroy(){
        //Clean up
        this.deleteCommentSub && this.deleteCommentSub.unsubscribe();
        this.deleteCommentSub = undefined;
    }
}
