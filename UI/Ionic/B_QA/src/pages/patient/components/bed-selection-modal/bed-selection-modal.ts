import { SiteLocationsService } from './../../services/site-locations.service';
import { IonicPage, ViewController, NavParams, LoadingController } from 'ionic-angular';
import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';

/**
 * Generated class for the BedSelectionModalComponent component.
 *
 * See https://angular.io/api/core/Component for more info on Angular
 * Components.
 */
@IonicPage()
@Component({
    selector: 'bed-selection-modal',
    templateUrl: 'bed-selection-modal.html',
    providers: [
        SiteLocationsService
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class BedSelectionModalComponent {
    @Input() patientId;

    private siteLocations$;
    private patient;
    private selectedLocationId;
    private locationSub;

    constructor(
        private viewCtrl: ViewController,
        private siteLocations: SiteLocationsService,
        private params: NavParams,
        public loadingCtrl: LoadingController,
        private cd: ChangeDetectorRef
    ) {
        this.patient = params.get('patient');
    }

    onLocationClick(itemId){
        this.selectedLocationId = itemId;
    }

    saveLocation(){

        if(this.selectedLocationId){
            let loader = this._showLoader('Moving to bed');
            this.locationSub = this.siteLocations.setPatientBed(this.patient.Ibex, this.selectedLocationId).subscribe(
                data => {
                    loader.setContent('Done.');
                    loader.setSpinner('bubbles');

                    setTimeout(() => {
                        this._hideLoader(loader);
                        this.dismiss(true);
                    }, 1000);

                    data && Object.assign(this.patient, this.patient, {
                        "Bed": data.Bed,
                        "Ward": data.Ward,
						"Ward2": data.Ward2,
                        _dirty: true
                    });
                    this.cd.detectChanges();
                },
                error => {
                    this._hideLoader(loader);
                    this.dismiss();
                }
            );
        }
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

    ionViewDidLoad() {
        this.siteLocations$ = this.siteLocations.fetchSiteLocations().map((list) => {
        	if (!list) {
        		return [];
			}

        	return list.filter((el) => {
        		if (this.patient && !this.patient.Ward2 && el.Id === '**RTB**') {
        			return false;
				}
				return el.Id !== '**SHARE**' && el.Id !== '**OOD**';
			});
		});
        this.cd.detectChanges();
    }

    ionViewDidLeave() {
        //Clean up
        this.locationSub && this.locationSub.unsubscribe();
        this.locationSub = undefined;
    }

    dismiss(result?) {
        this.viewCtrl.dismiss(result);
    }

}
