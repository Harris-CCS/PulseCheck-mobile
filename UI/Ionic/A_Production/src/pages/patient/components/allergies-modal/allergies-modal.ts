import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { PatientDetailsService } from './../../services/patient-details.service';
import { IonicPage, ViewController, NavParams } from 'ionic-angular';
import { GlobalVars } from './../../../../shared/utils/globals';

/**
 * Generated class for the AllergiesModalComponent component.
 *
 * See https://angular.io/api/core/Component for more info on Angular
 * Components.
 */
@IonicPage()
@Component({
    selector: 'allergies-modal',
    templateUrl: 'allergies-modal.html',
    providers: [
        PatientDetailsService
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllergiesModalComponent {
    private allergiesMeds$;
    private patient;
    private subscription;
    private allergies: Array<any> = [];
    private medications: Array<any> = [];

    constructor(
        private viewCtrl: ViewController,
        private patientDetailsService: PatientDetailsService,
        private params: NavParams,
        private globals: GlobalVars,
        private cd: ChangeDetectorRef,
    ) {
        this.patient = params.get('patient');
    }

    ionViewDidLoad() {
        this.allergiesMeds$ = this.patientDetailsService.fetchPatientAllergiesAndMed(this.patient.Ibex);
        this.subscription = this.allergiesMeds$.subscribe(result => {
            if(result){
                this.allergies = Array.isArray(result[0]) ? this.filterInactive(result[0]) : [];
                this.medications = Array.isArray(result[1]) ? this.filterInactive(result[1]): [];
                this.cd.detectChanges();
            }
        });
    }

    private filterInactive(list) {
        return list.filter((item) => {
            if (!item.Status || item.Status.Code != 'I') {
                return true;
            }
        })
    }

    ionViewDidLeave() {
        //Clean up
        this.subscription && this.subscription.unsubscribe();
        this.subscription = undefined;
    }

    dismiss() {
        this.viewCtrl.dismiss();
    }
}
