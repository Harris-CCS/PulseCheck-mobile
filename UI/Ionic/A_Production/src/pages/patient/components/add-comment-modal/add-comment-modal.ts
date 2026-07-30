import { IonicPage, ViewController, NavParams, LoadingController } from 'ionic-angular';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PatientDetailsService } from './../../services/patient-details.service';
import { GlobalVars } from './../../../../shared/utils/globals';

@IonicPage()
@Component({
    selector: 'add-comment-modal',
    templateUrl: 'add-comment-modal.html',
    providers: [
        PatientDetailsService
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class AddCommentModalComponent {
    private patient;
    private predefinedComments;
    private selectedCommentId;
    private activeSegment: string = 'predefined';
    private saveBtnDisabled: boolean = true;
    private customComment: string = "";
    private unstructuredCommentSubscription;
    private structuredCommentSubscription;
    
    constructor(
        private viewCtrl: ViewController,
        private params: NavParams,
        private patientService: PatientDetailsService,
        public loadingCtrl: LoadingController,
        public globals: GlobalVars
    ) {
        this.patient = params.get('patient');
        this.predefinedComments = params.get('predefinedComments');
    }

    dismiss(data?) {
        this.viewCtrl.dismiss(data);
    }

    segmentChanged(event){
        this.checkIfValid();
    }

    checkIfValid(){
        if(this.activeSegment === "custom"){
            return this.saveBtnDisabled = !this.customComment.trim();
        }else{
            return this.saveBtnDisabled = !this.selectedCommentId;
        }
    }

    onSelectPredefined(selectedCommentId){
        this.selectedCommentId = selectedCommentId;
        this.checkIfValid();
    }

    onChangeCustomComment(event){
        this.checkIfValid();
    }

    addNewComment(){
        let loader = this._showLoader('Saving...');
        if (this.activeSegment === "custom"){
            this.unstructuredCommentSubscription = this.patientService.addUnstructuredComment(this.patient.Ibex, this.customComment).subscribe(data => {
                this._onSuccess(loader);
            });
        }else{ 
            this.structuredCommentSubscription = this.patientService.addPredefinedComment(this.patient.Ibex, this.selectedCommentId).subscribe(data => {
                this._onSuccess(loader);
            });
        }
    }

    private _onSuccess(loader){
        loader.setContent('Done.');
        loader.setSpinner('bubbles');

        setTimeout(() => {
            this._hideLoader(loader);
            this.dismiss({reload: true});
        }, 1000);
    }

    private _showLoader(message: string) {
        let loader = this.loadingCtrl.create({
            content: message,
            spinner: 'crescent',
            cssClass: 'signal-complete'
        });
        
        loader.present();

        return loader;
    }

    private _hideLoader(loader) {
        loader.dismiss();
    }

    ionViewDidLeave() {
        this.unstructuredCommentSubscription && this.unstructuredCommentSubscription.unsubscribe();
        this.unstructuredCommentSubscription = undefined;
        this.structuredCommentSubscription && this.structuredCommentSubscription.unsubscribe();
        this.structuredCommentSubscription = undefined;
    }
}
