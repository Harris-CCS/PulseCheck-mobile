import { Injectable, OnDestroy } from '@angular/core';
import { PulseHttpClientProvider } from '../../../shared/providers/pulse-http-client/pulse-http-client';
import { Store } from '@ngrx/store';
import { AppState } from '../../../shared/models/app.state';
import * as SiteActions from '../../../shared/models/site/site.actions';
import * as BoardFiltersActions from '../../../shared/models/tracking-board/tracking-board.actions';
import { Subject, BehaviorSubject } from 'rxjs/Rx';
import { GlobalVars } from '../../../shared/utils/globals';

@Injectable()
export class TrackingBoardService implements OnDestroy {
    private activeSite$;
    private activeSite;
    private department;
    private trackingBoard$: BehaviorSubject<any> = new BehaviorSubject(null);
    private areas$: Subject<any[]> = new Subject();
    private MTBFilters;
    userInfo;
    private autoRefreshInterval;
    private order;
    private criticalResults:any[] = [];
    private newCriticalResults:any[] = [];
    private siteId;

    constructor(
        private requestProvider: PulseHttpClientProvider,
        private store: Store<AppState>,
        private globals: GlobalVars
    ) {
        //get saved site id
        this.activeSite$ = this.store.select('site');
        //start auto refresh interval
        this._autoRefresh();
    }

    loginToSite(site) {
        //login to selected site
        if (!site || !site.Id) {
            this.requestProvider.cleanAuth();
        }
        
        this.siteId = site.Id;
        this.newCriticalResults = [];
        this.criticalResults = [];
        this.areas$.next([]);

        this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/auth/site", {
            "SiteId": site.Id
        }).subscribe(data => {
            this.userInfo = data.UserInfo;
            //get roles for which the user can sign up based on his type
            this.userInfo.availableRoles = this._getAvailableRoles();
            this.userInfo.isDoctor = this.userInfo.Type == 'D';
            this.userInfo.isNurse = this.userInfo.Type == 'N';
            //get the MTB filters (disposition and patient)
            this._extractMTBFilters();
            this.activeSite = Object.assign({},data);
            //update site data
            this.store.dispatch(new SiteActions.Update(data));
            //get dpartments for the active site
            this.fetchActiveSiteDetails();
            this.globals.setGlobal('authorizationsDetails', this.prepareAuthDetails(data.UserInfo.NavigationOptions));
            this.globals.setGlobal(
                'authorizations',
                Array.isArray(data.UserInfo.NavigationOptions) ? data.UserInfo.NavigationOptions.map(item => {
                    return item.Code;
                }) : []
            );
            this.globals.setGlobal('userInfo', Object.assign({}, this.userInfo));
        }, error => {
            this.trackingBoard$.next({Patients: []});
        });
    }

    fetchActiveSiteDetails() {
        if (this.activeSite) {
            //fetch selected site details (most important data -> departments)
            this.requestProvider.request(
                PulseHttpClientProvider.RequestType.GET,
                "/sites/" + this.activeSite.Id
            ).subscribe(data => {
                this.activeSite.Departments = data.Departments;
                this.store.dispatch(new SiteActions.UpdateDepartments(data));
                //we use the first department
                this.department = this.activeSite.Departments[0];
                //get the tracking board
                this.fetchTrackingBoard();
                //get department areas
                this.fetchDepartmentDetails();
            }, error => {
                this.trackingBoard$.next({Patients: []});
                this.activeSite = undefined;
            });
        }
    }

    fetchTrackingBoard() {
        //need to have an active site before requesting the tracking board
        if (!this.activeSite) {
            this.loginToSite({Id: this.siteId});
            return;
        }

        //get the tracking board info for the current department (i.e the patients)
        if (this.department && this.department.Dept) {
            //filter param is used to filter by disposition on server
            let criticals = [];

            this.requestProvider
            .request(
                PulseHttpClientProvider.RequestType.GET,
                "/site/department/" + this.department.Dept + "/trackingboard/"
            ).subscribe(data => {
                //we need to process the order indicators of each patient in order to display the "lab results"
                for (let i=0; i<data.Patients.length; i++) {
                    let patient = data.Patients[i];

                    patient.orderIndicators = this._processOrderIndicators(patient.OrderIndicators);

                    if (patient.orderIndicators.status == 'critical') {
                        let len = patient.Providers.length;
                        let cnt = len;
                        
                        for (let i=0; i<len; i++) {
                            let provider = patient.Providers[i];

                            if (provider.User) {
                                cnt--;

                                if (provider.User.Id == this.userInfo.Id) {
                                    criticals.push(patient);
                                    break;
                                }
                            }
                        }

                        (cnt == len) && criticals.push(patient);
                    }
                }

                //determine new criticals
                this._processCriticals(criticals);
                //trigger a change on the observer
                this.trackingBoard$.next(data);
            }, error => {
                this.trackingBoard$.next({Patients: []});
            });
        }
    }

    fetchDepartmentDetails() {
        //get deparment details (most important info -> areas)
        if (this.department && this.department.Dept) {
            this.requestProvider.request(
                PulseHttpClientProvider.RequestType.GET,
                "/site/department/" + this.department.Dept
            ).subscribe(data => {
                //trigger change on areas observer
                this.areas$.next(data.Areas);
                this.department.Areas = data.Areas;
            });
        }
    }

    updateAssigneeFilter(filterCode:string) {
        this.store.dispatch(new BoardFiltersActions.UpdateAssignee(filterCode));
    }

    updateAreaFilter(area: string) {
        this.store.dispatch(new BoardFiltersActions.UpdateArea(area));
    }

    updateAdditionalFilters(filters: any) {
        this.store.dispatch(new BoardFiltersActions.UpdateAdditionalFilters(filters));
    }

    updateDispoFilter(filterCode: any) {
        this.store.dispatch(new BoardFiltersActions.UpdateDispoFilter(filterCode));
    }

    getActiveSite() {
        //get active site observer
        return this.activeSite$;
    }

    getTrackingBoard() {
        //get tracking board observer
        return this.trackingBoard$;
    }

    getAreas() {
        //get areas observer
        return this.areas$;
    }

    getFilters() {
        //get stored filters
        return this.store.select('boardFilters');
    }

    getNewCriticalResults() {
        return this.newCriticalResults;
    }

    setNewCriticalResults(newCriticalResults) {
        this.newCriticalResults = newCriticalResults;
    }

    ngOnDestroy() {
        //stop auto refresh
        clearInterval(this.autoRefreshInterval);
    }

    private _autoRefresh() {
        //refresh board every 1.5 minutes
        this.autoRefreshInterval = setInterval(() => {
            !this.globals.getGlobal('isPaused') && this.fetchTrackingBoard();
        }, 90000);
    }

    private _processCriticals(criticals) {
        let newCriticals = this.newCriticalResults || [];//list of patients with critical results

        //parse most recent critical results
        for (let i=0; i<criticals.length; i++) {
            let critical = criticals[i];
            let found = false;

            //check if the result is in the old list
            for (let j=0; j<this.criticalResults.length; j++) {
                if (critical.Ibex == this.criticalResults[j].Ibex) {
                    found = true;
                    break;
                }
            }

            //not in the old list, so we need to show it in the notification
            !found && newCriticals.push(critical);
        }

        //cache list
        this.criticalResults = criticals;
        //update new criticals list
        this.setNewCriticalResults(newCriticals);
    }
  
    private _extractMTBFilters() {
        if (!this.userInfo || !this.userInfo.MTBFilters) {
          return;
        }

        if (!this.MTBFilters) {
            this.MTBFilters = {};
        }

        //get MTB filters by type (patient -> All/Mine/Mine and None; and dispo filters)
        for (let i=0; i<this.userInfo.MTBFilters.length; i++) {
            let filter = this.userInfo.MTBFilters[i];
            this.MTBFilters[filter.Type] = this._setupFilterOptions(filter.Options);
        }
    }

    private _setupFilterOptions(filterOptions) {
        if (!filterOptions) {
            return;
        }

        for (let i=0; i<filterOptions.length; i++) {
            let filterOption = filterOptions[i];

            if (filterOption.Name == 'My Patients') {
                filterOption.Name = this.globals.getLabel('mine');
            }
        }

        return filterOptions;
    }

    //return available roles based on user type (doctor - "D" or nurse - "N")
    private _getAvailableRoles() {
        let type = this.userInfo.Type;

        if (type == 'D') {
            let roles = this.getDoctorRoles();
            //if user is subordinate he can not signup as an attendee
            this.userInfo.Subordinate == 'Y' && roles.splice(0, 1);

            return roles;
        }

        if (type == 'N') {
            return this.getNurseRoles();
        }
    }

    private _processOrderIndicators(orderIndicators) {
        let _orderIndicators:any = {};

        if (orderIndicators.length) {
            //patient has results, so we will display the lab results button
            _orderIndicators.hasResults = true;

            for (let i=0; i<orderIndicators.length; i++) {
                let orderIndicator = orderIndicators[i];
                
                if (orderIndicator.Name.indexOf('RESULT_NOT_VIEWED') > -1) {
                    //results are not viewed so display lab results with status color (normal, abnormal, critical)
                    _orderIndicators.status = 'normal';

                    if (orderIndicator.Name == 'CRITICAL_RESULT_NOT_VIEWED') {
                        _orderIndicators.status = 'critical';
                    }
        
                    if (orderIndicator.Name == 'ABNORMAL_RESULT_NOT_VIEWED') {
                        _orderIndicators.status = 'abnormal';
                    }
                }
        
                if (orderIndicator.Name == 'ORDER_LATE') {
                    _orderIndicators.late = true;
                }
        
                if (orderIndicator.Name == 'PATIENT_INDICATOR') {
                    _orderIndicators.patientIndicator = true;
                }
    
                if (orderIndicator.Name == 'ALL_ORDERS_DONE') {
                    _orderIndicators.allDone = true;
                }
            }
        }
        
        return _orderIndicators;
    }

    getRolePriorities() {
        //order in which roles should be displayed in signup
        let rolePrios = ['doctor', 'resident', 'primarynurse'];

        rolePrios = (this.userInfo && this.userInfo.Type == 'N') ? 
            rolePrios.concat(['extender', 'drextender']) : 
            rolePrios.concat(['drextender', 'extender']);

        return rolePrios;
    }

    getDoctorRoles() {
        return [
            {
                id: 'doctor',
                description: 'Attending'
            },
            {
                id: 'resident',
                description: 'Resident'
            },
            {
                id: 'drextender',
                description: 'Extender'
            }
        ];
    }

    getNurseRoles() {
        return [
            {
                id: 'primarynurse',
                description: 'Primary Nurse'
            },
            {
                id: 'extender',
                description: 'Nurse Extender'
            }
        ];
    }

    filter(filter: any): any {
        let trackingBoard = this.trackingBoard$.getValue();
        let patients = trackingBoard && trackingBoard.Patients;

        if (!patients || !filter) {
            return patients;
        }

        this.order = filter.additionalFilters.order;

        patients = patients.filter((item) => {
            let area = filter.area && filter.area[this.siteId];
           
            //filter list by areas
            if (area && area.length && !this._filterArea(item, area)) {
                return false;
            }

            //filter list by lab results
            if (filter.additionalFilters.display && !this._filterByLabResults(item, filter.additionalFilters.display)) {
                return false;
            }

            //filter list by patient MTB filter
            if ((filter.assigneeFilterCode == 'pM' || filter.assigneeFilterCode == 'pN') 
                && !this.filterByAssignee(item, filter.assigneeFilterCode)) {
                return false;
            }

            //filter by dispo MTB filter
            if (filter.dispoFilter != 'All' && !this._filterByDisposition(item, filter.dispoFilter)) {
                return false;
            }
    
            return true;
        });

        //sort list based on selected options
        this._sort(patients, filter.additionalFilters.sort);

        return patients;
    }

    private _filterArea(item, areas) {
        for (let i=0; i<areas.length; i++) {
            if (areas[i] == item.Ward) {
                return true;
            }
        }
    }

    private _filterByLabResults(item, filter) {
        if (!item.OrderIndicators || !item.OrderIndicators.length) {
            return;
        }

        for (let i=0; i<item.OrderIndicators.length; i++) {
            let text = item.OrderIndicators[i].Text;

            if (text && text.toLowerCase().indexOf(filter) !== -1) {
                return true;
            }
        }
    }

    private filterByAssignee(item, filterCode) {
        let roles = this.userInfo.availableRoles || [];

        if (filterCode == 'pM') {
            for (let i=0; i<item.Providers.length; i++) {
                let provider = item.Providers[i];

                //only users that are assigned to me
                if (provider.User && provider.User.Id == this.userInfo.Id) {
                    return true;
                }
            }
        }

        if (filterCode == 'pN') {
            let hasProviders = false;

            for (let i=0; i<item.Providers.length; i++) {
                let provider = item.Providers[i];

                if (provider.User && roles.findIndex(item => item.id === provider.Role.Id) != -1) {
                    hasProviders = true;

                    //users that are assigned to me
                    if (provider.User.Id == this.userInfo.Id) {
                        return true;
                    }
                }
            }

            //users that have no providers
            if (!hasProviders) {
                return true;
            };
        }
    }

    private _filterByDisposition(item, filterName) {
        if (filterName == 'Has Dispo') {
            return (item.DispoLocation && item.DispoLocation.Code) ? true : false;
        }

        if (filterName == 'No Dispo') {
            return (item.DispoLocation && item.DispoLocation.Code) ? false : true;
        }
    }

    private _sort(items:any[], props) {
        items.sort((a: any, b: any) => {
            let prop1 = this._getPropValue(a, props);
            let prop2 = this._getPropValue(b, props);

            if (prop1 < prop2) {
                return this.order ? -1 : 1;
            } else if (prop1 > prop2) {
                return this.order ? 1 : -1;
            } else {
                return 0;
            }
        });
    }

    private _getPropValue(item, prop) {
        //get property value based on sort option
        let roles;

        //sort by doctor attendees
        if (prop == 'prov') {
            roles = this.getDoctorRoles();
        }

        //sort by nurse attendees
        if (prop == 'prov_nurse') {
            roles = this.getNurseRoles();
        }

        if (roles) {
            //get the providers properties by which to sort
            return this._getProviderProp(item, roles);
        }

        let auxProp = prop.split(" ");

        if (auxProp.length > 1) {
            //property by which to sort is composed from multiple properties (ex: bed + area)
            return this._getCombinedProp(auxProp, item);
        }

        auxProp = prop.split(".");
        
        if (auxProp.length > 1) {
            //property by which to sort is describes by a dot notation 
            //(ex: we need the Code property from dispo DispoLocation -> DispoLocation.Code)
            return this._getDotNotationProp(auxProp, item);
        }

        return item[prop];
    }

    private _getCombinedProp(props, item) {
        let value = "";

        for (let i=0; i<props.length; i++) {
            value += item[props[i]];
        }

        return value;
    }

    private _getDotNotationProp(props, item) {
        let value = item;
        
        for (let i=0; i<props.length; i++) {
            value = value[props[i]];

            if (!value) {
                return props = 'Eun' ? "00" : "";
            }
        }

        return value;
    }

    private _getProviderProp(item, roles) {
        let defIdx = this.order ? 99 : 0;
        let primaryIdx = this.order ? 0 : 99;
        let value;
        let secondaryValue;
        
        if (item.Providers) {
            let prevIdx;

            for (let i=0; i<item.Providers.length; i++) {
                let provider = item.Providers[i];

                if (provider.User) {
                    let idx = roles.findIndex(item => item.id === provider.Role.Id);

                    if (idx != -1) {
                        //sort by most important roles first (prefix with primary idx)
                        if (typeof prevIdx != 'number' || idx < prevIdx) {
                            prevIdx = idx;
                            value = primaryIdx + idx + provider.User.Initials;
                        }
                    } else {
                        //sort by less important roles afterwards (prefix with secondary idx)
                        if (!secondaryValue) {
                            secondaryValue = defIdx + provider.User.Initials;
                        }
                    }
                } 
            }
        }

        return (value || secondaryValue || (defIdx + (this.order ? "zzzzz" : "0")));
    }

    private prepareAuthDetails(authList){
        let result;

        authList = Array.isArray(authList) ? authList : [];

        if(authList.length){
            result = {};
            for(let i=0; i < authList.length; i++){
                let item = authList[i];

                if (!result.hasOwnProperty(item.Code)){
                    result[item.Code] = Object.assign({}, item);
                }
            }
        }
        
        return result;
    }
}