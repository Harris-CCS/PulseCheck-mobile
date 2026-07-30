import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { NavParams, IonicPage, LoadingController } from 'ionic-angular';
import { LabResultsService } from '../../../../../shared/services/lab-results-service';
import { GlobalVars } from '../../../../../shared/utils/globals';

@IonicPage({
    "name": 'receivedResults'
})

@Component({
    selector: 'received-results',
    templateUrl: 'received-results.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class ReceivedResults {
    private patientId;
    private resultsSubscription;
    private canPostToChart;
    private allSelected = false;
    private selectedValues = [];
    private results;
    private collapsedData:object = {
        index: -1,
        collapsed: false
    };

    constructor(
        private labResultsService: LabResultsService,
        private params: NavParams,
        private cd: ChangeDetectorRef,
        private globals: GlobalVars,
        private loadingCtrl: LoadingController
    ) { 
        this.patientId = this.params.get('patientId');
        this.resultsSubscription = this.labResultsService.fetchLabResults(this.patientId).subscribe(data => {
            if (!data) {
                return;
            }
            let results = [];
            for (let i=0; i<data.length; i++) {
                let comp = data[i].Components;
                data[i].allSelected = true;
    
                if(comp && comp.length){
                    for (let j=0; j<comp.length; j++) {
                        //if it has at least one abnormal result mark the main category
                        if (!data[i].hasAbnormal && comp[j].IsAbnormal) {
                            data[i].hasAbnormal = true;
                        }
        
                        //if it has at least one critical result mark the main category
                        if (!data[i].hasCritical && comp[j].IsCritical) {
                            data[i].hasCritical = true;
                        }
        
                        //mark as unselected
                        if (comp[j].CanPostToChart) {
                            comp[j].selected = false;
                            //if true means main category can post at least one result
                            data[i].canPost = true;
                            data[i].allSelected = false;
                        } else {
                            //mark as selected
                            comp[j].selected = true;
                        }
                    }
    
                    if (!data[i].allSelected) {
                        this.canPostToChart = true;
                    }
                    results.push(data[i]);
                }
            }
    
            this.results = results;
            this.cd.detectChanges();
        }, error => {
            this.results = [];
            this.cd.detectChanges();
        });
    }

    ionViewWillUnload() {
        this.resultsSubscription && this.resultsSubscription.unsubscribe();
        this.resultsSubscription = undefined;
    }

    toggleList(result, $event, index) {
        //collapse/expand the main category list item
        result.show = !result.show;
        this.collapsedData = {
            index: index,
            collapsed: result.show
        };
        setTimeout(() => {
            this.cd.detectChanges();
        }, 0)
    }

    selectAllClicked() {
        let val = !this.allSelected;
        //deselect all values in this case
        if (!val) {
            this.selectedValues = [];
        }

        //select all possible values
        for (let i=0; i<this.results.length; i++) {
            let result = this.results[i];

            //if main category has results and at least one is selectable
            if (result.Components && result.Components.length && result.canPost) {
                for (let j=0; j<result.Components.length; j++) {
                    let comp = result.Components[j];

                    //result can be posted so mark it as selected
                    if (comp.CanPostToChart) {
                        comp.selected = val;
                        val && this.selectedValues.push(comp.LastLineNum);
                    }
                }

                //mark main category that all children selected
                result.allSelected = val;
            }
        }
    }

    checkAllComponentsSelected(result) {
        //main category has no selectable items
        if (!result.canPost) {
            return;
        }
        
        for (let i=0; i<result.Components.length; i++) {
            //at least one selectable result is not selected => not all results are selected
            if (result.Components[i].CanPostToChart && !result.Components[i].selected) {
                return;
            }
        }

        //if we get here, then all are selected in this category
        result.allSelected = true;
    }

    checkBoxChange(val, result) {
        if (val) {
            val && this.checkAllComponentsSelected(result);
            
            for (let i=0; i<this.results.length; i++) {
                if (!this.results[i].allSelected) {
                    break;
                }
    
                if (i == this.results.length - 1) {
                    this.allSelected = true;
                }
            }
        } else {
            result.allSelected = false;
        }
    }

    checkBoxClicked(component, lineNr) {
        let value = !component.selected;
        //deselect result
        if (!value) {
            let idx = this.selectedValues.indexOf(lineNr);

            //all selected is no longer the case
            this.allSelected = false;
            //remove from selected values
            (idx > -1) && this.selectedValues.splice(idx, 1);
        } else {
            this.selectedValues.push(lineNr);
        }

        setTimeout(() => {
            this.cd.detectChanges();
        }, 0)
    }

    postToChart() {
        let loader = this._showLoader(this.globals.getLabel('postingToChart'));
        
        this.labResultsService.postToChart(this.patientId, this.selectedValues).subscribe(data => {
            loader.setContent(this.globals.getLabel('done'));
            loader.setSpinner('bubbles');

            setTimeout(() => {
                this._hideLoader(loader);
                this.labResultsService.getNotifier().next(true);
            }, 1000);
        }, error => {
            this._hideLoader(loader);
        });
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
}
