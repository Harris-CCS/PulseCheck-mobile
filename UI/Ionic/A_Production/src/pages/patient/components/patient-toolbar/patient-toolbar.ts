import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ModalController } from 'ionic-angular';
import { PatientDetailsService } from './../../services/patient-details.service';
import { GlobalVars } from '../../../../shared/utils/globals';

@Component({
    selector: 'patient-toolbar',
    templateUrl: 'patient-toolbar.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientToolbarComponent {
    @Input() set onPatient(patient) {
        this.patient = patient;
        this.loadEncounters();
    };
    @Input() userInfo;
    @Input() rolePriorities;
    @Input() locationBusy;

    private patientDetails$;
    private patient;
    private patientSubscription;
    private viewHistoryBtn = {
        label: 'NO RESULTS FOR VISIT HISTORY',
        disabled: true
    }
    viewHistoryStatus: string = 'disabled';
    encounters: Array<object>;

    constructor(
        private modalCtrl: ModalController, 
        private patientDetailsService: PatientDetailsService,
        public globals: GlobalVars,
        private cd: ChangeDetectorRef
    ) {
        
    }

    onLocationClick(event){
        let bedSelectionModal = this.modalCtrl.create('BedSelectionModalComponent',{
            "patient": this.patient,
        });

        bedSelectionModal.onDidDismiss(success => {
            success && this.cd.detectChanges();
        });
        
        bedSelectionModal.present();
    }

    showHistoryPopup(event){
        if(!this.viewHistoryBtn.disabled){
            let historyModal = this.modalCtrl.create('HistoryModalComponent', {
                "patient": this.patient,
                "encounters": this.encounters
            });
            historyModal.present();
        }
    }

    showAllergiesMedicationsPopup(event){
        let alergiesModal = this.modalCtrl.create('AllergiesModalComponent', {
            "patient": this.patient
        });
        alergiesModal.present();
    }

    loadEncounters(){
        if(this.patient){
            this.patientDetails$ = this.patientDetailsService.fetchPatientDetails(this.patient.Ibex, ['patient.encounters']);
            this.patientSubscription = this.patientDetails$.subscribe(data => {
                if(data.Encounters){
                    this.changeHistoryBtn({
                        label: 'VIEW VISIT HISTORY',
                        disabled: false
                    })

                    if (data.Encounters && data.Encounters.length) {
                        data.Encounters[data.Encounters.length - 1].isMostRecent = true;
                    }
                    
                    this.encounters = data.Encounters;
                }else{
                    this.changeHistoryBtn({
                        label: 'NO RESULTS FOR VISIT HISTORY',
                        disabled: true
                    })
                }
            }, err => {
                this.changeHistoryBtn({
                    label: 'NO RESULTS FOR VISIT HISTORY',
                    disabled: true
                })
            });            
        }
    }

    onNewOrderClicked() {
        this._openModal('place-order', 'fetchMedicationOrders');
    }

    onNewNonMedOrderClicked() {
        this._openModal('place-nonmed-order', 'fetchNonMedicationOrders');
    }

    changeHistoryBtn(changes){
        this.viewHistoryBtn = Object.assign(this.viewHistoryBtn, changes);
        this.cd.detectChanges();
    }

    ngOnDestroy(){
        //Clean up
        this.patientSubscription && this.patientSubscription.unsubscribe();
        this.patientSubscription = undefined;
    }

    private _openModal(name, serviceCallbackName) {
        let patientId = this.patient.Ibex;
        let placeOrderModal = this.modalCtrl.create(name, {
			patientId: this.patient.Ibex,
            patientName: this.patient.DisplayName || (this.patient.FirstName + ' ' + this.patient.LastName),
            attendingPhysicianId: this.patient.attendingPhysicianId,
			userId: this.userInfo.Id
        });

        placeOrderModal.onDidDismiss(data => {
            //update MLXN tabs if needed
            data && this.patientDetailsService[serviceCallbackName](patientId);
        });
        
        placeOrderModal.present();
    }
}