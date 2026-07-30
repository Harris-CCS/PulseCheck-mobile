import { Component, Input, EventEmitter, Output, ChangeDetectorRef, OnInit } from '@angular/core';
import { GlobalVars } from '../../../../shared/utils/globals';
import { PlaceNonMedOrderService } from '../../services/place-nonmed-order-service';
import { LoadingController } from 'ionic-angular';

@Component({
    selector: 'services-list',
    templateUrl: 'services-list.html'
})

export class ServicesListComponent implements OnInit {
    @Input() items;
    @Output() onSelect:EventEmitter<any> = new EventEmitter<any>();
    private invalidSelectedServices = [];
    private invalidServicesMap = {};
    private loader;
    valid = false;

    constructor(
        public globals: GlobalVars,
        private placeNonMedOrderService: PlaceNonMedOrderService,
        private cd: ChangeDetectorRef,
        private loadingCtrl: LoadingController
    ) {}

    ngOnInit() {
        setTimeout(() => {
            this.cd.detectChanges();
        });
    }

    questionnaireValidChange(isValid, service) {
        if (isValid !== !this.invalidServicesMap[service.Code]) {
            //mark service questionnaire as valid/invalid
            if (isValid) {
                this.invalidServicesMap[service.Code] = false;
            } else {
                this.invalidServicesMap[service.Code] = true;
            }
    
            if (service.selected) {
                this._handleInvalidServices(service);
            }
        }
    }

    toggleItem(item) {
        this.onSelect.emit(item);
        this._handleInvalidServices(item);
    }

    toggleFavorite(service) {
        let msg = service.IsUserFavorite ? this.globals.getLabel('removeFromFavs') : this.globals.getLabel('addToFavs');

        this._showLoader(msg);
        this.placeNonMedOrderService.toggleFavorite(service).subscribe(result => {
            service.IsUserFavorite = !service.IsUserFavorite;
            this.placeNonMedOrderService.updateOriginalFavorites(service);
            this.cd.detectChanges();
            this._hideLoader();
        }, error => {
            this._hideLoader();
        });
    }

    private _handleInvalidServices(item) {
        if (!this.invalidServicesMap.hasOwnProperty(item.Code)) {
            //assume it's invalid when it's clicked for the first time
            this.invalidServicesMap[item.Code] = true;

            if (!item.loading) {
                return;
            }
        }
        
        if (item.selected && this.invalidServicesMap[item.Code]) {
            //add to invalid list
            this.invalidSelectedServices.push(item);
        } else {
            //remove from invalid list
            let idx = this.invalidSelectedServices.indexOf(item);
            (idx > -1) && this.invalidSelectedServices.splice(idx, 1);
        }
        
        //list is invalid if it has at least one invalid selected service
        this.valid = this.invalidSelectedServices.length ? false : true;
    }

    private _showLoader(message: string) {
        this.loader = this.loadingCtrl.create({
            content: message,
            spinner: 'crescent',
            cssClass: 'signal-complete'
        });
        
        this.loader.present();
    }

    private _hideLoader() {
        this.loader.setContent(this.globals.getLabel('done'));
        this.loader.setSpinner('bubbles');

        setTimeout(() => {
            this.loader.dismiss();
        }, 1000);
    }
}
