import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { PatientDetailsService } from './../../services/patient-details.service';
import { GlobalVars } from '../../../../shared/utils/globals';
import { AuthenticateActionService } from '../../../../shared/services/auth-action-service';

@IonicPage()
@Component({
    selector: 'page-tab1',
    templateUrl: 'tab-details.html'
})
export class TabDetails {
    private patientDetails$;
    private predefinedComments$;
    private patientDetailsSubscribe;
    private digitalSignatures$;
    private digitalSignatureSubscribe;
    private lastSignature;
    patient: any;
    userInfo: any; 
    simpleRow: boolean = true;
    rolePriorities: any;
    expiredSignature: boolean = false;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams, 
        public globals: GlobalVars,
        private patientDetailsService: PatientDetailsService,
        private authActionService: AuthenticateActionService
    ) {
        this.patient = this.navParams.data.patient;
        this.userInfo = this.navParams.data.userInfo;
        this.rolePriorities = this.navParams.data.rolePriorities;
    }

    ionViewDidLoad() {
        //get predefined comments
        this.predefinedComments$ = this.patientDetailsService.fetchDefaultSiteComments();
        this.loadComments(true);
    }

    loadComments(includeDigitalSignature?){
        if(this.patient){
            this.patientDetails$ = this.patientDetailsService.fetchPatientDetails(
                this.patient.Ibex, ['patient.comments','patient.chart.digitalsignatures']
            );

            this.patientDetailsSubscribe = this.patientDetails$.subscribe(data => {
                let comments;
                let latestComment;
                
                this.lastSignature = undefined;
                if(data){ 
                    let userInfo = this.globals.getGlobal('userInfo');
                    
                    this.checkSignature(data);
                    if (data.Comments && data.Comments.length) {
                        comments = Object.assign([], data.Comments);
                        latestComment = comments.find(item => {
                            return item && item.User.Id == userInfo.Id;
                        });
                    }
                }
            });
        }
    }

    checkSignature(data){
        let needToSign = false;
        
        if(data.Chart){
            let userInfo = this.globals.getGlobal('userInfo');

            needToSign = data.Chart.SignableEvents;
            if(data.Chart.DigitalSignatures && data.Chart.DigitalSignatures.length){
                this.lastSignature = data.Chart.DigitalSignatures.find(item => {
                    return item && item.User && userInfo && item.User.Id == userInfo.Id;
                });
            }
        }
        //TODO: ask if we overwrite the "SignableEvents" value
        // if(!this.lastSignature && !needToSign){
        //     needToSign = true;
        // }
        this.expiredSignature = needToSign;
    }

    loadDigitalSignatures(){
        if(this.patient){
            this.digitalSignatures$ = this.patientDetailsService.fetchPatientDetails(
                this.patient.Ibex, ['patient.chart.digitalsignatures']
            );

            this.digitalSignatureSubscribe = this.digitalSignatures$.subscribe(data => {
                this.checkSignature(data);
            });
        }
    }
    
    onRealoadComments(){
        this.loadComments();
    }

    signChart(){
        this.authActionService.authenticate(true, true, false, () => {
            this.doSign();
        });
    }

    doSign(){
        if (this.patient) {
            this.patientDetailsService.showLoader('Signing...');
            this.patientDetailsService.digitalSigning(this.patient.Ibex).subscribe(data => {
                this.patientDetailsService.hideLoader();
                this.loadDigitalSignatures();
            });
        }
    }

    ionViewDidUnload(){

    }
}
