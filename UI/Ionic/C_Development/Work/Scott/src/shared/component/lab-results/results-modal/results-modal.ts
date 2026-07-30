import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NavParams, ViewController, IonicPage } from 'ionic-angular';
import { LabResultsService } from '../../../../shared/services/lab-results-service';
import { SuperTabsController } from 'ionic2-super-tabs';
import { GlobalVars } from '../../../utils/globals';

@IonicPage()

@Component({
    selector: 'results-modal',
    templateUrl: 'results-modal.html',
    providers: [LabResultsService, SuperTabsController],
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class LabResultsModal {
    private patientId;
    private patientName;
    private tabs;
    private tabParams;
    private notifierSubscription;

    constructor(
        private labResultsService: LabResultsService,
        private viewCtrl: ViewController,
        private params: NavParams,
        private globals: GlobalVars
    ) { 
        this.patientId = this.params.get('patientId');
        this.patientName = this.params.get('patientName');

        this.tabs = {
			RECEIVED_RESULTS: 'receivedResults',
			LATE_RESULTS: 'lateResults',
        }
        
        this.tabParams = {
			patientId: this.patientId
        }
        
        this.notifierSubscription = this.labResultsService.getNotifier().subscribe(data => {
            data && this.dismiss();
        })
    }

    ionViewWillUnload() {
        this.notifierSubscription && this.notifierSubscription.unsubscribe();
        this.notifierSubscription = undefined;
    }

    dismiss() {
        this.viewCtrl.dismiss();
    }
}
