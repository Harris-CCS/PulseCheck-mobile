import { Component, ChangeDetectionStrategy } from '@angular/core';
import { IonicPage, NavController, NavParams} from 'ionic-angular';
import { SiteLocationsService } from './services/site-locations.service';
import { SuperTabsController } from 'ionic2-super-tabs';
import { PatientDetailsService } from './services/patient-details.service';
import { GlobalVars } from './../../shared/utils/globals';

@IonicPage(
    {
        name: 'patient-details'
    }
)
@Component({
    selector: 'page-patient',
    templateUrl: 'patient.html',
    providers: [
        SiteLocationsService,
        SuperTabsController,
        PatientDetailsService
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class PatientPage {
    root1tab = 'TabDetails';
    root2tab = 'VitalsPage';
    root3tab = 'MedicationPage';
    root4tab = 'LaboratoryPage';
    root5tab = 'XrayPage';
    root6tab = 'NursingPage';
    tabParams: any;
    title: string = 'Patient Details';

    private patient: any;
    private userInfo: any;
    private rolePriorities;
    private outstandingMedicationsSubscr;
    private outstandingNonMedicationsSubscr;
    public tabsPatient: Array<any> = [];
    private availableTabs: Array<any> = [];
    simpleRow: boolean = true;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        private patientService: PatientDetailsService,
        private superTabsCtrl: SuperTabsController,
        public globals: GlobalVars
    ) {
        this.patient = navParams.get('patient');
        if (!this.patient) {
			this.navCtrl.setRoot('TrackingBoardPage');
		}
        this.userInfo = navParams.get('userInfo');
        this.rolePriorities = navParams.get('rolePriorities');
        this.tabParams = {
            patient: this.patient,
            userInfo: this.userInfo,
            rolePriorities: this.rolePriorities
        }
        this.availableTabs = [
            {
                page: 'TabDetails',
                title: 'DETAILS',
            }, {
                page: 'VitalsPage',
                title: 'VITALS'
            }, {
                page: 'MedicationPage',
                id: 'medication-orders',
                icon: 'pulse-m'
            }, {
                page: 'LaboratoryPage',
                id: patientService.availableNonMed.LABORATORY,
                icon: 'pulse-l'
            }, {
                page: 'XrayPage',
                id: patientService.availableNonMed.XRAY,
                code: 'XRAY',
                icon: 'pulse-x'
            }, {
                page: 'NursingPage',
                id: patientService.availableNonMed.NURSING,
                icon: 'pulse-n'
            }
        ];

        this.changeAvailableTabs();
    }

    /**
     * Generate a list with tabs pages on which the user has access
     */
    changeAvailableTabs(){
        this.tabsPatient = this.availableTabs.filter(tab => {
            return !tab.code || this.globals.hasAuthorization(tab.code);
        });
    }

    ionViewDidLoad() {
        this.patientService.fetchOrders(this.patient.Ibex);
        this.outstandingMedicationsSubscr = this.patientService.getOutstandingMedicationOrdersNr().subscribe(data => {
            data ?
                this.superTabsCtrl.setBadge("medication-orders", data) :
                this.superTabsCtrl.clearBadge("medication-orders");
        });
        this.outstandingNonMedicationsSubscr = this.patientService.getOutstandingNonMedOrdersNr().subscribe(data => {
            if (!data) {
                return;
            }

            for (let id in data) {
                data.hasOwnProperty(id) && data[id] && this.superTabsCtrl.setBadge(id, data[id]);
            }
        });
    }

    ionViewDidLeave() {
        this.outstandingMedicationsSubscr && this.outstandingMedicationsSubscr.unsubscribe();
        this.outstandingMedicationsSubscr = undefined;
        this.outstandingNonMedicationsSubscr && this.outstandingNonMedicationsSubscr.unsubscribe();
        this.outstandingNonMedicationsSubscr = undefined;
    }
}
