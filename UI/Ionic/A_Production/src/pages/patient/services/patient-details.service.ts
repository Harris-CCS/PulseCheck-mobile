import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from './../../../shared/providers/pulse-http-client/pulse-http-client';
import { BehaviorSubject } from 'rxjs/Rx';
import { LoadingController } from 'ionic-angular';
import { GlobalVars } from '../../../shared/utils/globals';
import { forkJoin } from 'rxjs/Observable/forkJoin';

@Injectable()
export class PatientDetailsService {
    private medicationOrders$: BehaviorSubject<any[]> = new BehaviorSubject(null);
    private nonMedicationOrders;
    private outstandingMedicationOrders$: BehaviorSubject<number> = new BehaviorSubject(0);
    private outstandingNonMedicationOrders$: BehaviorSubject<any> = new BehaviorSubject(null);
    private loading;
    private nonMedOrders$: BehaviorSubject<any[]> = new BehaviorSubject(null);
    private medOrderStatuses = {
        GIVEN: this.globals.getLabel('given'),
        ACKNOWLEDGED: this.globals.getLabel('acknowledged'),
        ORDERED: this.globals.getLabel('ordered'),
        CANCELED: this.globals.getLabel('canceled')
    }
    private nonMedOrderStatuses = {
        10: this.globals.getLabel('ordered'),
        20: this.globals.getLabel('sent'),
        30: this.globals.getLabel('inProcess'),
        40: this.globals.getLabel('complete'),
        50: this.globals.getLabel('cancelAfterSent'),
        52: this.globals.getLabel('cancelBeforeSent')
    }
    public availableNonMed = {
        LABORATORY: "L",
        XRAY: "X",
        NURSING: "Q"
    }

    constructor(
        private requestProvider: PulseHttpClientProvider,
        private loadingCtrl: LoadingController,
        private globals: GlobalVars
    ) {}

    /**
     * Get certain patient details
     * @param id 
     * @param expands 
     */
    fetchPatientDetails(id, expands?: Array<string>) {
       return this.requestProvider.request(
           PulseHttpClientProvider.RequestType.GET,
           "/patient/"+ id + (expands && expands.length ? "?expand=" + expands.join(",") : "")
        ).share();
    }

    /**
     * Get the predefined comments
     */
    fetchDefaultSiteComments(){
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, "/site/comments");
    }

    /**
     * Get allergies and medications for a certain patient
     * @param patientId 
     */
    fetchPatientAllergiesAndMed(patientId){
        let allergies$ = this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET,
            "/patient/" + patientId + '/allergies'
        ).share();
        let meds$ = this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET,
            "/patient/" + patientId + '/currentmeds'
        ).share();

        return forkJoin([allergies$, meds$]);
    }

    deleteComment(patientId, commentId) {
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/patient/comment", {
            "Ibex": patientId,
            "Comments": [{
                "Id": commentId,
                "Name": null,
                "Remove": true
            }]
        })
    }

    addPredefinedComment(patientId, commentId){
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/patient/comment",{
            "Ibex": patientId,
            "Comments": [{
                "Id": commentId,
                "Name": null,
                "Remove": false
            }]
        })
    }

    addUnstructuredComment(patientId, commentText){
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/patient/comment",{
            "Ibex": patientId,
            "Comments": [{
                "Id": null,
                "Name": commentText,
                "Remove": false
            }]
        })
    }

    fetchMedicationOrders(patientId) {
        this.medicationOrders$.next(null);
        this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, "/patient/" + patientId + "/order/meds")
        .subscribe(data => {
            let outstanding: number = 0;
            let filteredMedOrders = [];

            if (!data) {
                this.medicationOrders$.next([]);
                return;
            }

            data = data.filter(order => {
                if (!order.DeleteDate) {
                    this._setupMedOrderStatus(order);

                    if (order.status == this.medOrderStatuses.ORDERED) {
                        outstanding++;
                        order.isOutstanding = true;
                    }

                    filteredMedOrders.push(order);

                    return true;
                }
            })

            //tell the orders list that we are displaying meds
            data.isMedList = true;
            //set the data
            this._sortMedOrders(data);
            this.medicationOrders$.next(data);
            //trigger the outstanding notification
            this.outstandingMedicationOrders$.next(outstanding);
        }, error => {
            this.medicationOrders$.next([]);
        });
    }

    fetchNonMedicationOrders(patientId) {
        this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, "/patient/" + patientId + "/orders")
        .subscribe(data => {
            this.groupNonMedicationOrders(data);
        }, error => {
            this.nonMedicationOrders = this.createNonMedOrdersStructure();
        });
    }

    fetchOrders(patientId) {
        this.fetchMedicationOrders(patientId);
        this.fetchNonMedicationOrders(patientId);
    }

    acknowledgeOrder(medOrder, patientId, userInfo) {
        this.showLoader('Acknowledging order...');
        
        this.requestProvider.request(
            PulseHttpClientProvider.RequestType.POST,
            "/patient/" + patientId + "/order/acknowledge",
            { 
                Id: medOrder.Id 
            }
        ).subscribe(data => {
            let outstanding = this.outstandingMedicationOrders$.getValue();
        
            outstanding && this.outstandingMedicationOrders$.next(--outstanding);
            data.status = this.medOrderStatuses.ACKNOWLEDGED;
            data.isOutstanding = false;
            Object.assign(medOrder, medOrder, data);
            this.hideLoader();
        }, error => {
            this.hideLoader();
        });
    }

    groupNonMedicationOrders(data) {
        let nonMedOutstanding = this.createNonMedOrdersStructure(0);

        this.nonMedicationOrders = this.createNonMedOrdersStructure();
        this._sortNonMedOrders(data);

        for (let i=0; i<data.length; i++) {
            let order = data[i];

            if (this.nonMedicationOrders[order.Type]) {
                let code = (order.Status && order.Status.Code) || 10;
    
                //means order is outstanding
                if (code == 10) {
                    order.isOutstanding = true;
                    nonMedOutstanding[order.Type]++;
                }
                
                if (code == 40 && (order.Type == this.availableNonMed.LABORATORY
                    || order.Type == this.availableNonMed.XRAY)) {

                    order.status = this.globals.getLabel('resulted');
                } else {
                    order.status = this.nonMedOrderStatuses[code];
                }

                this.nonMedicationOrders[order.Type].push(order);
            }
        }

        this.nonMedOrders$.next(this.nonMedicationOrders);
        this.outstandingNonMedicationOrders$.next(nonMedOutstanding);
    }

    createNonMedOrdersStructure(val?) {
        let structure = {};

        for (let id in this.availableNonMed) {
            if (this.availableNonMed.hasOwnProperty(id)) {
                structure[this.availableNonMed[id]] = typeof val != 'undefined' ? val : [];
            }
        }

        return structure;
    }

    getMedicationOrders() {
        return this.medicationOrders$;
    }

    getNonMedicationOrders() {
        return this.nonMedOrders$;
    }

    getOutstandingMedicationOrdersNr() {
        return this.outstandingMedicationOrders$;
    }

    getOutstandingNonMedOrdersNr() {
        return this.outstandingNonMedicationOrders$;
    }

    showLoader(message) {
        this.loading = this.loadingCtrl.create({
            content: message
        });
        
        this.loading.present();
    }

    hideLoader() {
        this.loading.dismiss();
        this.loading = undefined;
    }

    digitalSigning(patientId) {
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/patient/sign", {
            "Ibex": patientId
        })
    }

    private _sortNonMedOrders(data) {
        data.sort((a, b) => {
            let prop1 = (a.Status && a.Status.Code) + a.Name;
            let prop2 = (b.Status && b.Status.Code) + b.Name;

            if (prop1 < prop2) {
                return -1;
            } else if (prop1 > prop2) {
                return 1;
            } else {
                return 0;
            }
        });
    }

    private _sortMedOrders(data) {
        data.sort((a, b) => {
            let prop1 = a.statusWeight + a.Name;
            let prop2 = b.statusWeight + b.Name;

            if (prop1 < prop2) {
                return -1;
            } else if (prop1 > prop2) {
                return 1;
            } else {
                return 0;
            }
        });
    }

    private _setupMedOrderStatus(order) {
        //need weight for sorting by status importance
        if (order.CancelDate) {
            order.status = this.medOrderStatuses.CANCELED;
            order.statusWeight = 40;
            return
        }

        if (order.GiveDate) {
            order.status = this.medOrderStatuses.GIVEN;
            order.statusWeight = 30;
            return;
        }

        if (order.AckDate) {
            order.status = this.medOrderStatuses.ACKNOWLEDGED;
            order.statusWeight = 20;
            return;
        }

        order.status = this.medOrderStatuses.ORDERED;
        order.statusWeight = 10;
    }
}
