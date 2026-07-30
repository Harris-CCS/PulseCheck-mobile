import { Component } from '@angular/core';
import { IonicPage, NavParams, ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';
import { PlaceNonMedOrderService } from '../../services/place-nonmed-order-service'

@IonicPage({
    name: 'non-med-groups'
})

@Component({
	selector: 'non-med-groups-page',
	templateUrl: 'non-med-groups.html',
})

export class NonMedGroupsPage {
    private orders$;
    private selectedItems = [];
    private groupDetails;
    private fetchGroupSubscribe;

	constructor(
        private globals: GlobalVars,
        private params: NavParams,
        private placeNonMedOrderService: PlaceNonMedOrderService,
        private modalCtrl: ModalController
	) {
        this.orders$ = this.placeNonMedOrderService.fetchNonMedOrders();
        this.placeNonMedOrderService.getFavoriteChangeNotifier().subscribe(service => {
            let origMap = this.placeNonMedOrderService.getOriginalGroupsMap();

            for (let orderNum in origMap) {
                let origData = origMap[orderNum];

                if (origData && origMap.hasOwnProperty(orderNum)) {
                    let groups = origData.order.Groups;

                    for (let i=0; i<groups.length; i++) {
                        let services = groups[i].Services;
        
                        if (services) {
                            for (let j=0; j<services.length; j++) {
                                if (services[j].Number == service.Number) {
                                    services[j].IsUserFavorite = service.IsUserFavorite;
                                    services[j].original.IsUserFavorite = service.IsUserFavorite;
                                }
                            }
                        }
                    }
                }
            }
        }) 
    }

    onSelect(item) {
        if (!item.Groups && !item.loading) {
            //get item groups if they are not loaded or in progress
            this.fetchGroupSubscribe = this.placeNonMedOrderService.fetchGroupOrders(item, this.params.get('patientId')).subscribe(data =>{
                //trigger a change for collapsible-list directive in order to trigger a refresh
                this.groupDetails = data;
            });
        } 
    }

    onCreateOrderClicked() {
		let orderNonMeds = this.modalCtrl.create('ConfirmNonMedOrderModal', {
            patientId: this.params.get('patientId'),
			orders: this.selectedItems,
            attendingPhysicianId: this.params.get('attendingPhysicianId')
        });

        orderNonMeds.onDidDismiss(data => {
            //restore original values for loaded groups if data
            if (data) {
                this.placeNonMedOrderService.getOriginalGroups();
                this.selectedItems = [];
            }
        });
        
        orderNonMeds.present();
    }
    
    ionViewWillUnload() {
        this.fetchGroupSubscribe && this.fetchGroupSubscribe.unsubscribe();
        this.fetchGroupSubscribe = undefined;
    }
}
