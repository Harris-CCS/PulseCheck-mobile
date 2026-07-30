import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { PatientDetailsService } from './../../services/patient-details.service';
import { GlobalVars } from '../../../../shared/utils/globals';

@IonicPage()
@Component({
    selector: 'page-vitals',
    templateUrl: 'vitals.html',
    providers:[
        PatientDetailsService
    ]
})
export class VitalsPage {
    private patient;
    private vitals$;
    private signVitals: Array<object>;
    private vitalsSubscribe;
    private latestVitals: Array<object> = [
        {type: ['BP Systolic', 'BP Diastolic'], label:'BP'}, 
        {type:'Pulse', label:'Pulse'}, 
        {type: 'Respiration', label: 'Resp'},
        {type: 'O2 Saturation', label: 'O2 sat'},
        {type: 'Temperature', label: 'Temp'}
    ];
    private gridOptions: object = {
        types:[
            {type: 'BP', label:'BP'}, 
            {type:'Pulse', label:'Pulse'}, 
            {type: 'Respiration', label: 'Resp'},
            {type: 'O2 Saturation', label: 'O2'},
            {type: 'Pain', label: 'Pain'},
            {type: 'Temperature', label: 'Temp'}
        ]
    }

    private pulseListOptions: object = {
        type: 'Pulse'
    }

    private respirationListOptions: object = {
        type: 'Respiration'
    }

    private O2ChartListOptions: object = {
        type: 'O2 Saturation'
    }

    private PainListOptions: object = {
        type: 'Pain'
    }

    private TemperatureListOptions: object = {
        type: 'Temperature'
    }

    private BPListOptions: object = {
    }

    private activeView: string = 'GRID';
    private changeViewTxt: object = {
        'GRID': 'View vitals charts',
        'CHART': 'View grid data'
    };
    
    private gridOrder = 'desc';
    userInfo: any;
    rolePriorities: any;
    constructor(
        public navCtrl: NavController, 
        public navParams: NavParams, 
        private patientDetailsService: PatientDetailsService,
        public globals: GlobalVars
    ) {
        this.patient = this.navParams.data.patient;
        this.userInfo = this.navParams.data.userInfo;
        this.rolePriorities = this.navParams.data.rolePriorities;
    }

    changeView(){
        this.activeView = this.activeView === "GRID" ? "CHART" : "GRID";
    }

    changeOrder(){
        this.gridOrder = this.gridOrder === "asc" ? "desc" : "asc";
    }

    ionViewDidLoad(){
        if (this.patient) {
            this.vitals$ = this.patientDetailsService.fetchPatientDetails(this.patient.Ibex, ['patient.vitalsigns'])
            this.vitalsSubscribe = this.vitals$.subscribe(data => {
                if (data && Array.isArray(data.VitalSigns)) {
                    this.signVitals = data.VitalSigns.filter(item => {
                        return item && item.Value !== "" && item.Status && item.Status.Code === "A";
                    });

                    if(this.signVitals.length === 1 && this.signVitals[0]['Type'] === "Time"){
                        this.signVitals = [];    
                    }
                } else {
                    this.signVitals = [];
                }
            });
        }
    }

    ionViewWillLeave() {
        this.vitalsSubscribe && this.vitalsSubscribe.unsubscribe();
        this.vitalsSubscribe = undefined;
    }
}
