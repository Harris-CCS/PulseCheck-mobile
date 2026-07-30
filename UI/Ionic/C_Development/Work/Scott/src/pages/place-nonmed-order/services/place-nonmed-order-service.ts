import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../../../shared/providers/pulse-http-client/pulse-http-client';
import { FavoritesService } from '../../../shared/services/favorites-service';

@Injectable()
export class PlaceNonMedOrderService {
    private originalGroupsMap = {};
    private originalSearch;

	constructor(
        private requestProvider: PulseHttpClientProvider,
        private favoriteService: FavoritesService
    ) {}

    fetchNonMedOrders() {
        return this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, '/site/pathways/orders');
    }

    fetchGroupOrders(order, patientId) {
        let fetchGroup$ = this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, '/patient/' + patientId + '/pathway/' + order.Num).share();

        fetchGroup$.subscribe(data => {
            if (!data.Groups) {
                data.Groups = [];
            }

            //mark it for refresh in collapsible list
            data.refresh = true;
            //mark it as loaded
            data.loading = false;
            //cache original data so we can restore if cancel or order is successfully placed
            this._addToGroupMap(order, data.Groups);
            //clone so we don't alter original data
            data.Groups = this._cloneGroups(data.Groups);
            //trigger update in the component
            Object.assign(order, order, data);
        }, error => {
            Object.assign(order, order, {
                Groups: [],
                loading: false,
                refresh: true
            });
        });
        
        return fetchGroup$;
    }

    fetchFavorites() {
        return this.favoriteService.fetchFavorites().subscribe(data => {
            this.favoriteService.getFavorites().next(this._normalizeServices(data));
        });
    }

    searchOrders(str: string, patientId) {
        str = str && str.trim();
        return str && this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET, '/patient/' + patientId + '/orders/search?name=' + str
        ).map(data => {
            //cache original data
            this.originalSearch = data || [];
            return this._cloneGroups(data);//clone original data so we don't alter it
        });
    }

    fetchQueries(patientId, service) {
        this.requestProvider
        .request(PulseHttpClientProvider.RequestType.GET, '/patient/' + patientId + '/orders/services/' + service.Code + '/queries')
        .subscribe(data => {
            if (!data) {
                data = [];
            }

            //mark it for refresh in collapsible list
            service.refresh = true;
            //mark it as loaded
            service.loading = false;
            //clone so we don't alter original data
            service.Queries = this._cloneQueries(data);
        }, error => {
            Object.assign(service, service, {
                Queries: [],
                loading: false,
                refresh: true
            });
        });
    }

    placeNonMedOrder(orders, orderingPhysician, patientId) {
        return this.requestProvider.request(
            PulseHttpClientProvider.RequestType.POST, '/patient/' + patientId + '/orders',
            this._cleanPayload(orders, orderingPhysician)
        );
    }

    toggleFavorite(service) {
        if (!service.IsUserFavorite) {
            return this.requestProvider.request(
                PulseHttpClientProvider.RequestType.POST, '/user/favorites/orders', {
                    Number: service.Number
                }
            );
        } else {
            return this.requestProvider.request(
                PulseHttpClientProvider.RequestType.DELETE, '/user/favorites/orders/' + service.Number
            )
        }
    }

    updateOriginalFavorites(service) {
        let favs = this.favoriteService.getFavorites().getValue();
        
        service.original.IsUserFavorite = service.IsUserFavorite;

        if (!service.IsUserFavorite) {
            let idx = this.favoriteService.removeFavorite(service);
            idx > -1 && favs.splice(idx, 1);
        } else {
            this.favoriteService.addFavorite(service.original);
            favs.push(this._normalizeService(service.original));
        }

        this.favoriteService.getFavorites().next(favs);
        this.getFavoriteChangeNotifier().next(service);
    }

    getOriginalGroups() {
        //get original data
        for (let orderNum in this.originalGroupsMap) {
            let origData = this.originalGroupsMap[orderNum];

            if (origData && this.originalGroupsMap.hasOwnProperty(orderNum)) {
                Object.assign(origData.order, origData.order, {
                    Groups: this._cloneGroups(origData.groups),
                    refresh: !origData.order.refresh//we also need to trigger a refresh for the collapsible directive
                })
            }
        }
    }

    getOriginalGroupsMap() {
        return this.originalGroupsMap;
    }

    getOriginalSearch() {
        //get original data
        return this._cloneGroups(this.originalSearch);
    }

    getOriginalFavorites() {
        let favs$ = this.favoriteService.getFavorites();
        return favs$.next(this._normalizeServices(this.favoriteService.getOriginals()));
    }

    getFavorites() {
        return this.favoriteService.getFavorites();
    }

    getFavoriteChangeNotifier() {
        return this.favoriteService.getFavoriteChangeNotifier();
    }

    private _addToGroupMap(order, groups) {
        //cache expanded items
        this.originalGroupsMap[order.Num] = {
            order: order,
            groups: groups
        };
    }

    private _cloneGroups(groups) {
        let clonedGroups = [];

        for (let i=0; i<groups.length; i++) {
            clonedGroups.push(Object.assign({}, groups[i], {
                Services: this._normalizeServices(groups[i].Services, true)
            }));
        }

        return clonedGroups;
    }

    private _normalizeServices(services, dirty?) {
        //clone and alter the object structure to better suit our needs
        let _services = [];

        if (services) {
            for (let i=0; i<services.length; i++) {
                dirty && (services[i].dirty = dirty);
                _services.push(this._normalizeService(services[i]));
            }
        }

        return _services;
    }

    private _normalizeService(origService) {
        let service = Object.assign({}, origService, {
            Queries: this._cloneQueries(origService.Queries),
            original: origService
        });

        if (service.MaxQuantity > 1) {
            //need to show a dropdown instead of a checkbox
            let max = service.MaxQuantity + 1;

            service.selected = 0;
            //generate dropdown options (0 -> maxQuantity)
            service.options = Array(max).fill(1, 0, max).map((x, i) => {
                return {
                    text: i,
                    value: i
                }
            });
        }

        return service;
    }

    private _cloneQueries(queries) {
        //clone and alter the object structure to better suit our needs
        let clonedQueries = [];
        
        if (queries) {
            for (let i=0; i<queries.length; i++) {
                clonedQueries.push(this._normalizeQuery(Object.assign({}, queries[i])));
            }
        }

        return clonedQueries;
    }

    private _normalizeQuery(query) {
        let val = query.Value;

        //change date/time values to ISO formats
        if (val) {
            if (query.Type == "dateonly") {
                query.Value = this._formatDate(val);
                return query;
            }
    
            if (query.Type == "time") {
                query.Value = this._formatDate(val) + "T" + val.substr(8, 2) + ":" + val.substr(10, 2);
                return query;
            }
    
            if (query.Type == "timeonly") {
                let date = new Date();
                let time = val.substr(0, 2) + ":" + val.substr(2, 2);

                query.Value = date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate() + "T" + time;
                return query;
            }
        }

        if (query.Type == 'other') {
            //other queries have 1 input field and 1 dropdown field
            //they are mutually exclusive so we need to toggle between value
            query.freeTextValue = "";
            query.selectorValue = "";

            if (val) {
                //check if the original value is in the codes list (options for the dropdown)
                for (let i=0; i<query.Codes.length; i++) {
                    if (query.Codes[i].Value == val) {
                        //value is in the list, so set it as the prefilled value in the dropdown
                        query.selectorValue = val;
                        break;
                    }
                }

                //the value is not in the dropdown, set it as prefilled in the text input
                if (!query.selectorValue) {
                    query.freeTextValue = val;
                }
            }
        }

        return query;
    }

    private _formatDate(val) {
        return val.substr(0, 4) + "-" + val.substr(4, 2) + "-" + val.substr(6, 2);
    }

    private _cleanPayload(orders, orderingPhysician) {
        //we don't need to send all the data and custom obj structures
        let cleanServices = [];
        
        for (let i=0; i<orders.length; i++) {
            let services = orders[i].Services;

            //strip down unnecessary obj properties, reformat query values 
            if (services) {
                for (let j=0; j<services.length; j++) {
                    let service = services[j];
    
                    service.selected && cleanServices.push({
                        ServiceCode: service.Code,
                        Queries: this._cleanQueries(service.Queries),
                        OrderingPhysician: orderingPhysician,
                        Quantity: service.MaxQuantity > 1 ? parseInt(service.selected, 10) : service.MaxQuantity
                    });
                }
            }
        }
        
        return cleanServices;
    }

    private _cleanQueries(queries) {
        let cleanQueries = [];

        for (let i=0; i<queries.length; i++) {
            let query = queries[i];
            let realValue = this._extractQueryRealValue(query);

            cleanQueries.push({
                Mnemonic: query.Mnemonic,
                Value: realValue
            })
        }

        return cleanQueries;
    }

    private _extractQueryRealValue(query) {
        if (query.Type == "other") {
            return query.freeTextValue || query.selectorValue || "";
        }

        if (query.Value) {
            if (query.Type == "dateonly") {
                //server needs format YYYYMMDD000000
                return query.Value.split("-").join("") + "000000";
            }
    
            if (query.Type == "timeonly") {
                //server needs format YYYYMMDDHHmm00
                return query.Value.split(":").join("");
            }
    
            if (query.Type == "time") {
                //server needs format HHmm
                let val = query.Value.substr(0, query.Value.length - 1).split("T");
                return  val[0].split("-").join("") + val[1].split(":").join("")
            }
        }

        return query.Value;
    }
}
