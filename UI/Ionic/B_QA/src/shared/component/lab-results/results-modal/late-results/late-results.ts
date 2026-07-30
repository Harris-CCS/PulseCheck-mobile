import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { NavParams, IonicPage } from 'ionic-angular';
import { LabResultsService } from '../../../../../shared/services/lab-results-service';
import { GlobalVars } from '../../../../../shared/utils/globals';

@IonicPage({
    "name": 'lateResults'
})

@Component({
    selector: 'late-results',
    templateUrl: 'late-results.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class LateResults {
    private results$;

    constructor(
        private labResultsService: LabResultsService,
        private params: NavParams,
        private globals: GlobalVars
    ) { 
        this.results$ = this.labResultsService.getLateLabResults();
        this.labResultsService.fetchLateLabResults(this.params.get('patientId'));
    }
}
