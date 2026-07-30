import { Component, ChangeDetectionStrategy, ChangeDetectorRef, OnInit } from '@angular/core';
import { NavParams, ViewController, IonicPage } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';

@IonicPage()
@Component({
    selector: 'additional-filters',
    templateUrl: 'additional-filters.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class AdditionalFilters implements OnInit {
    private sort = 'LOSMins';
    private order;
    private display;
    private sortingOrder;
    private sortingOptions;
    private displayOptions;

    constructor(
        private viewCtrl: ViewController,
        private params: NavParams,
        private globals: GlobalVars,
        private cd: ChangeDetectorRef
    ) {
        this.sort = this.params.get('sort');
        this.order = this.params.get('order');
        this.display = this.params.get('display');
        this.sortingOrder = this._getDefaultSortingOrder();
        this.sortingOptions = this._getDefaultSortingOptions();
        this.displayOptions = this._getDefaultDisplayOptions();
    }

    ngOnInit() {
        setTimeout(() => {
            this.cd.detectChanges();
        }, 0); 
    }

    dismiss() {
        this.viewCtrl.dismiss();
    }

    save() {
        this.viewCtrl.dismiss({
            "sort": this.sort,
            "order": this.order,
            "display": this.display
        });
    }

    private _getDefaultSortingOrder() {
        return [
            {
                "label": this.globals.getLabel('ascending'),
                "value": "asc"
            },
            {
                "label": this.globals.getLabel('descending'),
                "value": ""
            }
        ];
    }

    private _getDefaultSortingOptions() {
        return [
            {
                "label": this.globals.getLabel('patientName'),
                "value": 'LastName FirstName'
            },
            {
                "label": this.globals.getLabel('bedArea'),
                "value": 'Ward Bed'
            },
            {
                "label": this.globals.getLabel('disposition'),
                "value": "DispoLocation.Code"
            },
            {
                "label": this.globals.getLabel('los'),
                "value": "LOSMins"
            },
            {
                "label": this.globals.getLabel('nurse'),
                "value": "prov_nurse"
            },
            {
                "label": this.globals.getLabel('provider'),
                "value": "prov"
            },
            {
                "label": this.globals.getLabel('urgency'),
                "value": "Urgency.Eun"
            }
        ];
    }

    private _getDefaultDisplayOptions() {
        return [
            {
                "label": this.globals.getLabel('all'),
                "value": ""
            },
            {
                "label": this.globals.getLabel('abnormal'),
                "value": "abnormal"
            },
            {
                "label": this.globals.getLabel('critical'),
                "value": "critical"
            } 
        ];
    }
}
