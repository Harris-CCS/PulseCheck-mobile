import { Component, NgZone } from '@angular/core';
import { Platform } from 'ionic-angular';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { ViewChild } from '@angular/core';
import { NavController } from 'ionic-angular';
import { AuthenticationService } from '../shared/services/authentication-service';
import { LockScreen } from '../shared/component/lock/lock';
import { Storage } from "../shared/utils/storage";
import { Subscription } from 'rxjs/Rx';
import { ServerConfigurationService } from '../shared/services/server-configuration-service';
import { SettingsService } from '../shared/services/settings-service';
import { GlobalVars } from '../shared/utils/globals';
import { DeviceRegistrationService } from '../shared/services/device-registration-service';
import { NetworkCheckService } from '../shared/services/network-service';

declare global {
    interface Window { GibberishAES: any; }
}

@Component({
	templateUrl: 'app.html',
	providers: [LockScreen, NetworkCheckService]
})

export class PulseCheck {
	@ViewChild('myNav') nav: NavController;
	rootPage: string; //ToDo: Replace with a string all the pages and remove import
	private onResumeSubcription:Subscription;
	private onConnectSubscription: Subscription;
	private onDisconnectSubscription: Subscription;
	private idleMonitor;
	private pauseSubscription;
	private deviceRegCheckPending;

	constructor(
		private platform: Platform,
		private statusBar: StatusBar,
		private splashScreen: SplashScreen,
		private authService: AuthenticationService,
		private serverConf: ServerConfigurationService,
		private settingsSevice: SettingsService,
		private lockScreen: LockScreen,
		private globals: GlobalVars,
		private zone: NgZone,
		private deviceRegistrationService: DeviceRegistrationService,
		private networkService: NetworkCheckService
	) {
		this.globals.setGlobal('isMobile', this.platform.is('cordova'));
		this.platform.ready().then(() => {
			// Okay, so the platform is ready and our plugins are available.
			// Here you can do any higher level native things you might need.
			this.statusBar.styleDefault();
			this.splashScreen.hide();
			this.deviceRegistrationService.setupUDID(() => {
				this.checkServerURL();
			});
			if (!this.networkService.isConnected()) {
				this.networkService.show();
			}
		});
		//observe when user resumes the application
		this.onResumeSubcription = this.platform.resume.subscribe(()=> {
			//always show the lock screen when resuming
			this.globals.setGlobal('isPaused', false);
			this.checkDeviceRegistration(true);

			if (this.authService.isAuthenticated()) {
				this.authService.keepAlive();
				this.showLockScreen();
				this.monitorIdle();
			}
		});

		this.pauseSubscription = this.platform.pause.subscribe(() => {
			this.globals.setGlobal('isPaused', true);
			this.authService.killKeepAlive();
			this.clearIdleMonitor();
		});

		this.platform.registerBackButtonAction(function(event) {
			if (this.lockScreen.isLocked()) {
				return;
			}

			if (this.nav.canGoBack()) {
				this.nav.pop({});
				return;
			}

			this.platform.exitApp();
		}.bind(this), 100);

		this.zone.runOutsideAngular(() => {
			document.addEventListener('touchstart', this.resetIdleMonitor);
			document.addEventListener('pointerdown', this.resetIdleMonitor);
			document.addEventListener('click', this.resetIdleMonitor);
			document.addEventListener('mousemove', this.resetIdleMonitor);
		});

		this.onConnectSubscription = this.networkService.onConnect().subscribe(data => {
			if (this.deviceRegCheckPending) {
				this.deviceRegCheckPending = false;
				this.checkDeviceRegistration();
			}

			this.networkService.hide();
		});

		this.onDisconnectSubscription = this.networkService.onDisconnect().subscribe(data => {
			this.networkService.show();
		});
	}

	private checkServerURL() {
		// if there is no server URL configured, ask for it
		if (!this.serverConf.get()) {
			let serverConfSubscription = this.serverConf.show(true).subscribe(data => {
				serverConfSubscription.unsubscribe();
				// the server is setup, redo the init phase
				this.checkServerURL();
			});

			return
		}

		this.checkDeviceRegistration();
	}

	private checkDeviceRegistration(resume?) {
		if (!this.globals.getGlobal('isMobile')) {
			this.globals.setGlobal('friendlyName', 'Desktop');
			!resume && this.initialiseApp();
		} else {
			this.deviceRegistrationService.isRegistered().subscribe(data => {
				if (!this.globals.getGlobal('friendlyName') && data) {
					this.globals.setGlobal('friendlyName', data.FriendlyName);
				}

				this.globals.setGlobal('isRegistered', true);
				!resume && this.initialiseApp();
			}, error => {
				if (!this.networkService.isConnected()) {
					this.deviceRegCheckPending = true;
					return;
				}

				this.globals.setGlobal('isRegistered', false);
				this.authService.isAuthenticated() && this.authService.logout();

				if (error.status == 0) {
					this.serverConf.show(true, {
						message: this.globals.getLabel('checkNetworkMessage'),
						onCloseCallback: () => {
							this.checkDeviceRegistration();
						}
					});

					return;
				}

				!resume && this.initialiseApp();
			});
		}
	}

	private initialiseApp() {
		//monitor the authentication state
		this.authService.getAuthState().subscribe(authState => {
			let isAuthenticated = authState && authState.isAuthenticated;

			//update authentication data
			this.authService.setAuthData(authState);

			if (isAuthenticated) {
				//refresh the token if it's expired
				if (this.authService.isTokenExpired()) {
					this.authService.refreshToken();
					return;
				}

				this.authService.keepAlive();
				this.settingsSevice.setUser(authState.userName);
				!this.idleMonitor && this.settingsSevice.isConfigured() && this.monitorIdle();
			}

			//determine what the start page is
			if (!this.rootPage) {
				this.setupRootPage(isAuthenticated);
				setTimeout(() => {
					this.rootPage && !this.nav.getActive() && this.nav.setRoot(this.rootPage);
				}, 0);
				return;
			}

			//go back to login if no longer authenticated
			if (!isAuthenticated) {
				this.clearIdleMonitor();
				//clear logged user
				this.settingsSevice.setUser(null);
				this.lockScreen.unlock();
				this.authService.killKeepAlive();
			}
		});
	}

	setupRootPage(isAuthenticated) {
		if (this.globals.getGlobal('isMobile') && !this.globals.getGlobal('isRegistered')) {
			this.rootPage = 'DeviceRegistrationPage';
			return;
		}

		if (!isAuthenticated) {
			this.rootPage = 'LoginPage';
			return;
		}

		//go to config page if there is no pin
		if (!this.settingsSevice.isConfigured()) {
			this.rootPage = 'ConfigPage';
		} else {
			//show lock screen and pick main entry page
			this.lockScreen.setNextRootPage(typeof Storage.get("site") === 'number' ? 'TrackingBoardPage' : 'SiteSelectionPage');
			this.showLockScreen();
		}
	}

	showLockScreen() {
		if (this.lockScreen.isLocked() || !this.settingsSevice.isConfigured()) {
			return;
		}

		this.lockScreen.lock();
	}

	resetIdleMonitor = () => {
		if (!this.idleMonitor) {
			return;
		}

		this.clearIdleMonitor();
		this.monitorIdle();
	}

	clearIdleMonitor() {
		clearInterval(this.idleMonitor);
	}

	monitorIdle() {
		this.zone.runOutsideAngular(() => {
			this.idleMonitor = setInterval(() => {
				this.showLockScreen();
			}, 120000);
		});
	}

	ngOnDestroy() {
		this.onResumeSubcription.unsubscribe();
		this.onConnectSubscription.unsubscribe();
		this.onDisconnectSubscription.unsubscribe();
	}
}
