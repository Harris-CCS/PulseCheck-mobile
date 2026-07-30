import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { GlobalVars } from './../../utils/globals';

@Component({
    selector: 'group-list',
    templateUrl: 'group-list.html'
})

export class GroupListComponent implements OnInit {
    private subListName;
    private subList;
    private listTypes = {
        SIMPLE_MED_LIST: 'simple-med-list',
        SIMPLE_NONMED_LIST: 'simple-nonmed-list'
    }
    private  collapsedData:object = {
        index: -1,
        collapsed: false
    };
    private refreshIdx = -1;
    private refreshData = {
        idx: -1,
        date: undefined
    }
    
    @Input() selectedItems;
    @Input() items;
    @Input() listName;
    @Input() noDataMessage;
    @Output() onSelect: EventEmitter<any> = new EventEmitter<any>();
    @Input() listType;
    @Input() loadingMessage;
    @Input() set onGroupDetails(data){
        if (Array.isArray(this.items)){
            let searchedItem = this.items.find(item =>{
                return item.Num === data.Num;
            });

            if(searchedItem){
                this.refreshData = {
                    idx: this.items.indexOf(searchedItem),
                    date: undefined
                }
            }
        }
    };

    constructor(
        public globals: GlobalVars
    ) {}

    ngOnInit() {
        if (!this.listType) {
            this.listType = this.listTypes.SIMPLE_MED_LIST;
        }

        if (this.listType == this.listTypes.SIMPLE_NONMED_LIST) {
            this.subList = this.globals.getLabel('orders');
            this.subListName = 'Groups';
        } else {
            this.subList = this.globals.getLabel('medications').toLowerCase();
            this.subListName = 'Medications';
        }

        if (!this.loadingMessage) {
            this.loadingMessage = this.globals.getLabel('loading');
        }
    }

    dirtyItemsChange(val, item) {
        item.refresh = val;
        this.refreshData = {
            idx: this.items.indexOf(item),
            date: (new Date()).getTime()
        }
    }

    onHeaderClicked(item, index) {
        item.collapse = !item.collapse;
        this.collapsedData = {
            index: index,
            collapsed: item.collapse
        };
        this.onSelect.emit(item);
    }
}
