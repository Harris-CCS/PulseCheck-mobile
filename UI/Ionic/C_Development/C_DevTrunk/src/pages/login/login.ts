import { Component } from '@angular/core';
import { IonicPage, NavController } from 'ionic-angular';
import { LoginService } from './services/login-service';
import { SettingsService } from '../../shared/services/settings-service';

@IonicPage()
@Component({
	selector: 'page-login',
	templateUrl: 'login.html',
	providers: [LoginService]
})
export class LoginPage {
	private authSubscription;

	constructor(
		public navCtrl: NavController,
		private loginService: LoginService,
		private settingsService: SettingsService
	) {
		this.authSubscription = this.loginService.getAuthenticated()
		.subscribe(data => {
			//once we are logged in we need to configure the app
			if (data && data.isAuthenticated) {
			this.settingsService.isConfigured() ? this.goToTrackingBoardPage() : this.goToConfigPage();
			}
		});
	}

	ionViewDidLeave() {
		this.authSubscription && this.authSubscription.unsubscribe();
	}

	// When Login is done, go to TrackingBoard Page
	goToTrackingBoardPage(){
		this.navCtrl.setRoot('TrackingBoardPage');
	}

	// If config is required go to Config Page
	goToConfigPage(){
		this.navCtrl.push('ConfigPage');
	}
}
