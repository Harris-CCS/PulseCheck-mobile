import {
    Component, Input, EventEmitter, Output,
    OnInit, ChangeDetectionStrategy, ChangeDetectorRef 
} from '@angular/core';
import { ModalController } from 'ionic-angular';
import { GlobalVars } from './../../utils/globals';

@Component({
    selector: 'simple-order-list',
    templateUrl: 'simple-order-list.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class SimpleOrderListComponent implements OnInit {
    private shouldShowCancel;
    private displayItems;
    private searchStr = "";
    private originalItems;
    private _selectedItems;
    @Input() nonMedList;
    @Input() hasSearch;
    @Input() loadingMessage;
    @Input() set items(data) {
        if (data) {
            //if search cache original items and display only filtered
            if (this.hasSearch) {
                this.originalItems = data;
                this.onSearch();
            } else {
                //directly display original items
                this.displayItems = data;
            }
        }
    };
    @Input() listName;
    @Input() set selectedItems(data) {
        this._selectedItems = data;
    };
    //tell parent components that some items are dirty
    @Output() dirtyItemsChange: EventEmitter<any> = new EventEmitter<any>();

    constructor(
        public globals: GlobalVars,
        private modalCtrl: ModalController,
        private cd: ChangeDetectorRef
    ) {
        this.shouldShowCancel = true;
        this.selectedItems = [];
    }

    ngOnInit() {
        if (!this.loadingMessage) {
            //set default loading message
            this.loadingMessage = this.globals.getLabel('loading');
        }

        setTimeout(() => {
            this.cd.detectChanges();
        }, 0)
    }

    editItem(order) {
        let editModal = this.modalCtrl.create(this.nonMedList ? 'EditNonMedOrderModal' : 'EditOrderModal', {
            order: order
        });

        editModal.onDidDismiss(data => {
            if (!order.dirty) {
                if (data) {
                    //mark item as dirty and notify parent
                    order.dirty = true;
                    this.dirtyItemsChange.emit(true);
                } else {
                    //user clicked cancel, so deselect if not dirty
                    order.selected = false;
                }
            }
            
            //item has changes, so re-render
            this.cd.detectChanges();
        });

		editModal.present();
    }

    showInteractions($event, order) {
        this._showPopover($event, order, 'InteractionsPopover', 'interactions-popover');
    }

    showComponents($event, order) {
        this._showPopover($event, order, 'ComponentsPopover', 'components-popover');
    }

    toggleItem(item) {
        if (item.selected) {
            this._selectedItems.push(item);

            if (!item.dirty) {
                //show edit modal directly if not dirty
                this.editItem(item);
                this.dirtyItemsChange.emit(false);
            }
        } else {
            //remove from selected items
            let idx = this._selectedItems.indexOf(item);
            (idx > -1) && this._selectedItems.splice(idx, 1);
        }
    }

    onSearch() {
        if (!this.searchStr || !this.originalItems) {
            this.displayItems = this.originalItems;
            return;
        }

        //filter by name
        this.displayItems = this.originalItems.filter((item) => {
            if (item.Name.toLowerCase().indexOf(this.searchStr.toLocaleLowerCase()) > -1) {
                return true;
            }
        }); 
    }

    private _showPopover($event, order, popoverName, cssClass) {
        this.modalCtrl.create(popoverName, {
            order: order
        }, {
            cssClass: cssClass
        }).present({
            ev: $event
        });
    }
}
