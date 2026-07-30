import { Component, ViewChild  } from '@angular/core';
import { IonicPage, NavController } from 'ionic-angular';
import { SiteSelectionService } from '../../shared/services/site-selection-service';
import { LoadingController } from 'ionic-angular';
import { SiteSelectionComponent } from '../../shared/component/site-selection/site-selection';

/**
 * Generated class for the SiteSelectionPage page.
 *
 * See http://ionicframework.com/docs/components/#navigation for more info
 * on Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-site-selection',
  templateUrl: 'site-selection.html'
})
export class SiteSelectionPage {
  @ViewChild(SiteSelectionComponent) siteSelComp: SiteSelectionComponent;
  private loading;
  private sites$;
  private sitesSubscription;
  private autoShow:boolean;

  constructor(public navCtrl: NavController,
    public siteSelectionService: SiteSelectionService,
    public loadingCtrl: LoadingController) {

    this.loading = this.loadingCtrl.create({
      content: 'Loading Sites! Please Wait...'
    });
    this.autoShow = true;
    this.loading.present();
  }

  ngAfterViewInit() {
    this.sites$ = this.siteSelectionService.getSites();
    this.sitesSubscription = this.sites$.subscribe(data => {
      if (!data || data.length == 0 || !this.siteSelComp) {
        return;
      }

      //auto select site if only one is available
      (data.length) === 1 && this.siteSelComp.selectSite(data[0]);
      this.loading.dismiss();
    });
  }

  ionViewWillLeave() {
    this.sitesSubscription && this.sitesSubscription.unsubscribe();
    this.sitesSubscription = undefined;
  }

  selectSite(site) {
    if (site && typeof site.Id === 'number') {
      this.navCtrl.setRoot('TrackingBoardPage');
    }
  }
}
