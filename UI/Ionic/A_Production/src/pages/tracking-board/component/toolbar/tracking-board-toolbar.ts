import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy} from '@angular/core';
import { AlertController, ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';

@Component({
  	selector: 'tracking-board-toolbar',
	templateUrl: 'tracking-board-toolbar.html',
	changeDetection: ChangeDetectionStrategy.OnPush
})

export class TrackingBoardToolbar {
	private patientFilterOptions;
	private dispoFilterOptions;
	private selectedPatientFilter;
	private selectedDispositionFilter;
	private areaFilterOptions;
	private selectedAreasFilter;
	private additionalFilters;
	private siteAreaFilters;
	private _filterTypes = {
		"DISPOSITION": "DispositionFilter",
		"AREAS": "AreasFilter",
		"ADDITIONAL_FILTERS": "AdditionalFilters",
		"PATIENT": "PatientFilter"
	}
	private _activeAlertFilter;
	@Input() patientsNr;
	@Input() siteId;
	@Input() set selectedFilters(data:any) {
		this.siteAreaFilters = (typeof data.area !== 'object' || !data.area) ? {} : data.area;
		this.additionalFilters = data.additionalFilters;
		this.selectedPatientFilter = data.assigneeFilterCode;
		this.selectedDispositionFilter = data.dispoFilter;
	} 
	@Input() set MTBFilters(data:any) {
		if (!data) {
			return;
		}

		let dispoFilters = data.dispo || [];

		dispoFilters = this._processDispoFilters(dispoFilters);
		this.updateSelectedFilters(dispoFilters, this._filterTypes.DISPOSITION, this.selectedDispositionFilter);
		this.patientFilterOptions = data.patient;
		this.dispoFilterOptions = dispoFilters;
	}
	@Input() set areasList(data:any[]) {
		if (!data || !data.length) {
			this.areaFilterOptions = null;
			this.selectedAreasFilter = null;
			return;
		}

		this.selectedAreasFilter = this.siteAreaFilters && this.siteAreaFilters[this.siteId];

		let areaFilters = [];
		let values = this.selectedAreasFilter || [];

		//build area filter data
		for (let i=0; i<data.length; i++) {
			areaFilters.push({
				"Name": data[i].Name,
				"Code": data[i].Ward,
				"Selected": !this.selectedAreasFilter
			});
			!this.selectedAreasFilter && values.push(data[i].Ward);
		}

		this.updateSelectedFilters(areaFilters, this._filterTypes.AREAS, values);
		this.areaFilterOptions = areaFilters;
	}
	@Output() dispoFilterChanged: EventEmitter<string> = new EventEmitter<string>();
	@Output() areaFilterChanged: EventEmitter<string> = new EventEmitter<string>();
	@Output() additionalFiltersChanged: EventEmitter<any> = new EventEmitter<any>();
	@Output() assigneeFilterChanged: EventEmitter<any> = new EventEmitter<any>();

	constructor(
		public alertCtrl: AlertController,
		public modalCtrl: ModalController,
		private globals: GlobalVars
	) {
	}

	updateSelectedFilters(filters, type, value?) {
		if (!filters || !filters.length || !type) {
			return;
		}

		Array.isArray(value) ? this._updateMultiSelect(filters, type, value) : this._updateSingleSelect(filters, type, value);
	}

	private _updateMultiSelect(filters, type, value?) {
		if (typeof value !== "undefined") {
			for (let i=0; i<filters.length; i++) {
				let filter = filters[i];
				let found = false;
		
				for (let i=0; i<value.length; i++) {
					if (value[i] == filter.Code) {
						filter.Selected =  true;
						found = true;
					}
				}

				if (!found) {
					filter.Selected =  false;
				}
			}
		}

		//set selected filter type
		if (value) {
			this['selected' + type] = value;
		}
	}

	private _updateSingleSelect(filters, type, value?) {
		for (let i=0; i<filters.length; i++) {
			let filter = filters[i];

			if (typeof value !== "undefined") {
				filter.Selected = value == filter.Code ? true : false;
			}

			if (filter.Selected) {
				this['selected' + type] = filter.Code;
			}
		}
	}

	private _processDispoFilters(filters) {
		let copy = [];

		for (let i=0; i<filters.length; i++) {
			if (filters[i].Name == "All" || filters[i].Name == "Has Dispo" || filters[i].Name == "No Dispo") {
				filters[i].Code = filters[i].Name;
				copy.push(filters[i]);
			}
		}

		return copy;
	}

	showAlert(title:string, filterOptions:any, alertType:string, multiselect?:boolean) {
		let inputType = multiselect ? 'checkbox' : 'radio';
		let alert = this.alertCtrl.create({
			title: title,
			cssClass: 'filter'
		});

		alert.addButton({
			text: this.globals.getLabel('cancel'),
			role: 'cancel',
			handler: data => {
				this._activeAlertFilter = undefined;
			}
		});

		alert.addButton({
			text: this.globals.getLabel('ok'),
			cssClass: "confirm",
			handler: this.onFilterSelected
		});

		for (let i=0; i<filterOptions.length; i++) {
			let filterOption = filterOptions[i];

			alert.addInput({
				type: inputType,
				label: filterOption.Name,
				value: filterOption.Code,
				checked: filterOption.Selected
			});
		}

		alert.present();
		this._activeAlertFilter = alertType;
	}

	filterChange(event) {
		this.assigneeFilterChanged.emit(event.value);
	}

	areasClicked() {
		this.showAlert(this.globals.getLabel('filterByArea'), this.areaFilterOptions, this._filterTypes.AREAS, true);
	}

	dispositionsClicked() {
		this.showAlert(this.globals.getLabel('filterByDispo'), this.dispoFilterOptions, this._filterTypes.DISPOSITION);
	}

	sortingClicked() {
		let additionalFilters = this.modalCtrl.create('AdditionalFilters', this.additionalFilters);

		additionalFilters.onDidDismiss(data => {
			data && this.onFilterSelected(data);
		});
		additionalFilters.present();
		this._activeAlertFilter = this._filterTypes.ADDITIONAL_FILTERS;
	}

	onFilterSelected = (value) => {
		if (this._activeAlertFilter == this._filterTypes.DISPOSITION) {
			this.updateSelectedFilters(this.dispoFilterOptions, this._filterTypes.DISPOSITION, value);
			this.dispoFilterChanged.emit(value);
		}

		if (this._activeAlertFilter == this._filterTypes.AREAS) {
			this.updateSelectedFilters(this.areaFilterOptions, this._filterTypes.AREAS, value);
			this.siteAreaFilters[this.siteId] = value;
			this.areaFilterChanged.emit(this.siteAreaFilters);
		}

		if (this._activeAlertFilter == this._filterTypes.ADDITIONAL_FILTERS) {
			this.additionalFilters = value;
			this.additionalFiltersChanged.emit(value);
		}

		this._activeAlertFilter = undefined;
	}
}
