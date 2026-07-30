import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { IonicApp, IonicErrorHandler, IonicModule } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';
import { StoreModule } from '@ngrx/store';
import { PulseCheck } from './app.component';
import { PulseHttpClientProvider } from '../shared/providers/pulse-http-client/pulse-http-client';
import { AuthenticationService } from '../shared/services/authentication-service';
import { SettingsService } from '../shared/services/settings-service';
import { SiteSelectionService } from '../shared/services/site-selection-service';
import { HttpModule } from "@angular/http";
import { SiteReducer } from '../shared/models/site/site.reducer';
import { AuthReducer } from '../shared/models/auth/auth.reducer';
import { BoardFiltersReducer } from '../shared/models/tracking-board/tracking-board.reducer';
import { SharedComponentsModule } from '../shared/component/shared.components.module';
import { ServerConfigurationService } from "../shared/services/server-configuration-service";
import { OrderService } from '../shared/services/order-service';
import { FavoritesService } from '../shared/services/favorites-service';
import { GlobalVars } from '../shared/utils/globals';
import { Device } from '@ionic-native/device';
import { DeviceRegistrationService } from '../shared/services/device-registration-service';
import { NativePageTransitions } from '@ionic-native/native-page-transitions';
import { Network } from '@ionic-native/network';
import { UniqueDeviceID } from '@ionic-native/unique-device-id';
import { AuthenticateActionService } from '../shared/services/auth-action-service';

@NgModule({
	declarations: [
		PulseCheck
	],
	imports: [
		SharedComponentsModule,
		BrowserModule,
		IonicModule.forRoot(PulseCheck, {
			backButtonText: '',
			preloadModules: true,
			loadingSpinner: 'crescent',
			spinner: 'crescent'
		}),
    HttpModule,
		StoreModule.forRoot({
			site: SiteReducer,
			auth: AuthReducer,
			boardFilters: BoardFiltersReducer
		})
	],
	bootstrap: [
		IonicApp
	],
	entryComponents: [
		PulseCheck
	],
	providers: [
		StatusBar,
		SplashScreen,
		{
			provide: ErrorHandler,
			useClass: IonicErrorHandler
		},
		PulseHttpClientProvider,
		AuthenticationService,
		SiteSelectionService,
		ServerConfigurationService,
		SettingsService,
		GlobalVars,
		OrderService,
		Device,
		DeviceRegistrationService,
		NativePageTransitions,
		Network,
		FavoritesService,
		UniqueDeviceID,
		AuthenticateActionService
	]
})

export class AppModule {}
