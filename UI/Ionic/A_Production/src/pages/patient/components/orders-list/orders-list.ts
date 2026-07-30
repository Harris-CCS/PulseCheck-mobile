import { Component, Input, EventEmitter, Output } from '@angular/core';
import { GlobalVars } from '../../../../shared/utils/globals';

@Component({
    selector: 'orders-list',
    templateUrl: 'orders-list.html',
})
export class OrdersListComponent {
    @Input() set orders(data) {
        this.collapsedData = {
            index: -1,
            collapsed: false
        }
        this.ordersList = data;
    };
    @Input() userInfo;
    @Output() onAcknowledge: EventEmitter<any> = new EventEmitter<any>();
    private ordersList;

    collapsedData:object = {
        index: -1,
        collapsed: false
    };
    constructor(
        public globals: GlobalVars
    ) {}

    onHeaderClicked(order, index) {
        order.collapse = !order.collapse;
        this.collapsedData = {
            index: index,
            collapsed: order.collapse
        };
    }
    
    onAcknowledgeClicked($event, order) {
        $event.stopPropagation();
        this.onAcknowledge.emit(order);
    }
}
