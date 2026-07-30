import { Component, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild, OnInit } from '@angular/core';
import { IonicPage, NavController, Refresher, ModalController, LoadingController } from 'ionic-angular';
import { TrackingBoardService } from './services/tracking-board-service';
import { GlobalVars } from '../../shared/utils/globals';
import { CriticalNotification } from './component/critical-notification/critical-notification';
import { TrackingBoardList } from './component/list/tracking-board-list';
 
@IonicPage()
@Component({
	selector: 'page-tracking-board',
	templateUrl: 'tracking-board.html',
	providers: [TrackingBoardService],
	changeDetection: ChangeDetectionStrategy.OnPush
})

export class TrackingBoardPage implements OnInit {
	title: string = 'Tracking Board';
	private activeSiteSubscription;
	private siteId;
	private loader;
	private filters$;
	private filtersSubscription;
	private selectedFilters = {
		assigneeFilterCode: undefined,
		area: undefined,
		additionalFilters: undefined,
		dispoFilter: undefined
	};
	private trackingBoardSubscription;
	private patients;
	private refresher;
	private rolePriorities;
	private selectedPatient;
	private patientsNr;
	@ViewChild(CriticalNotification) notification:CriticalNotification;
	@ViewChild(TrackingBoardList) list:TrackingBoardList;
	
	constructor(
		private navCtrl: NavController, 
		private boardService: TrackingBoardService,
		private cd: ChangeDetectorRef,
		private globals: GlobalVars,
		private modalCtrl: ModalController,
		private loadingCtrl: LoadingController
	) {
		
	}

	ionViewDidEnter() {
		if (!this.patients || !this.selectedPatient || !this.selectedPatient._dirty) {
			return;
		}

		this.selectedPatient._dirty = false;
		this.list.refresh(this.selectedPatient);
		this.selectedPatient = undefined;
	}

	ngOnInit() {
		this.notification.onHide(data => {
			//user clicked view
			data && this._viewCriticals();
			//always set the new crticals array to null when dismissing
			this.boardService.setNewCriticalResults(null);
		});
	}

	cleanRefresher() {
		if (this.refresher) {
			this.refresher.complete();
			this.refresher = undefined;
		}
	}

	dispoFilterChanged(filterCode) {
		this.selectedFilters.dispoFilter = filterCode;
		this.boardService.updateDispoFilter(filterCode);
	}

	assigneeFilterChanged(filterCode) {
		this.setAssigneeFilter(filterCode);
		this.boardService.updateAssigneeFilter(filterCode);
	}

	areaFilterChanged(value) {
		this.selectedFilters.area = value;
		this.boardService.updateAreaFilter(value);
	}

	additionalFiltersChanged(value) {
		this.selectedFilters.additionalFilters = value;
		this.boardService.updateAdditionalFilters(value);
	}

	selectPatient(data) {
		this.selectedPatient = data[0];

		this.navCtrl.push('patient-details', {
			patient: data[0],
			userInfo: data[1],
			rolePriorities: data[2]
		});
	}

	setAssigneeFilter(filterCode: string) {
		this.selectedFilters.assigneeFilterCode = filterCode;
	}

	refresh(refresher: Refresher) {
		this.refresher = refresher;
		this.boardService.fetchTrackingBoard();
	}

	ionViewDidLoad() {
		this.filters$ = this.boardService.getFilters();
		this.filtersSubscription = this.filters$.subscribe(data => {
			this.selectedFilters = data;
			this.patients = this.boardService.filter(this.selectedFilters);
		});
		this.activeSiteSubscription = this.boardService.getActiveSite().subscribe(data => {
			if (data && data.Id !== this.siteId) {
				if (this.siteId) {
					(this.navCtrl.getActive().id !== 'TrackingBoardPage') && this.navCtrl.pop();
					this.loader = this.loadingCtrl.create({
						content: 'Changing site...',
						spinner: 'crescent'
					});
					this.loader.present();
				}

				this.siteId = data.Id;
				this.boardService.loginToSite(data);
				this.notification.hide();
			}

			this.cleanRefresher();
		}, error => {
			this.hideLoader()
		});

		this.trackingBoardSubscription = this.boardService.getTrackingBoard().subscribe(data => {
			if (data) {
				let patientsNr = data && data.Patients && data.Patients.length;
				this.patientsNr = typeof patientsNr == 'number' ? (patientsNr + "") : undefined;
				this.rolePriorities = this.boardService.getRolePriorities();
				this.patients = this.boardService.filter(this.selectedFilters);
			}

			this._handleCriticals();
			this.cleanRefresher();
			this.hideLoader()
		}, error => {
			this.hideLoader()
		});
	}

	private hideLoader() {
		if (this.loader) {
			this.loader.dismiss();
			this.loader = undefined;
		}
	}
	
	ionViewWillUnload() {
		this.activeSiteSubscription && this.activeSiteSubscription.unsubscribe();
		this.activeSiteSubscription = undefined;
		this.filtersSubscription && this.filtersSubscription.unsubscribe();
		this.filtersSubscription = undefined;
		this.trackingBoardSubscription && this.trackingBoardSubscription.unsubscribe();
		this.trackingBoardSubscription = undefined;
	}

	private _handleCriticals() {
		let criticalResults = this.boardService.getNewCriticalResults();
		let len = criticalResults && criticalResults.length;

		//we have new critical results
		if (len) {
			if (!this.notification.isVisible()) {
				this.notification.show();
			}

			this.notification.setMessage(
				len == 1 ? 
				criticalResults[0].FirstName + " " + criticalResults[0].LastName : 
				len + ' patients'
			);
		}
	}

	private _viewCriticals() {
		let criticalResults = this.boardService.getNewCriticalResults();
		let len = criticalResults.length;

		//filter by critical resutls
		if (len > 1) {
			this.additionalFiltersChanged(Object.assign({}, this.selectedFilters.additionalFilters, {
				display: 'critical'
			}));
			//trigger a change and update the UI
			this.cd.detectChanges();
			
			return;
		}

		//only one patient with critical results so open the details
		(len == 1) && this.modalCtrl.create('LabResultsModal', {
			"patientId": criticalResults[0].Ibex,
			"patientName": criticalResults[0].FirstName + " " + criticalResults[0].LastName
		}).present();
	}
}