import { Directive, Input, ElementRef } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Directive({
    selector: '[pulse-collapsible-list]' // Attribute selector
})
export class CollapsibleListDirective {
    @Input() collapsibleItemCls: string;
    @Input() set collapsedIndex(data){
        let index = parseInt(data.index);
        
        if(index >=0){
            let collapsible_item = this.el.nativeElement.children[index];
            if (collapsible_item){
                this.toggleElemVisibility(collapsible_item, data.collapsed);
                setTimeout(() => {
                    let content = collapsible_item.getElementsByClassName(this.collapsibleItemCls);

                    if (content && content.length) {
                        let dom_elem = content[0];
                        
                        if(data.collapsed){//content visible
                            collapsible_item.adjustedValue = dom_elem.scrollHeight;
                        }
                        this.adjustPosition(index + 1, collapsible_item.adjustedValue, data.collapsed);
                    }
                }, 10);
            }
        }else{
            setTimeout(() => {
                this.adjustPosition(0);
            }, 0); 
        }
    }

    @Input() set refreshData(data) {
        let index = data.idx;
        if(index >=0 ){
            let collapsible_item = this.el.nativeElement.children[index];
            if (collapsible_item){
                this.toggleElemVisibility(collapsible_item, true);
                setTimeout(() => {
                    let content = collapsible_item.getElementsByClassName(this.collapsibleItemCls);

                    if (content && content.length) {
                        let dom_elem = content[0];
                        
                        //if(data.collapsed){//content visible
                            collapsible_item.adjustedValue = dom_elem.scrollHeight;
                        //}
                        this.adjustPosition(index + 1, collapsible_item.adjustedValue, true, true);
                    }
                }, 10);
            }
        }
    }

    constructor(
        private el: ElementRef,
        private sanitizer: DomSanitizer
    ) {
        this.el.nativeElement.className += " collapsible-list";
    }

    private toggleElemVisibility(item, collapse) {
        let elem = item.getElementsByClassName(this.collapsibleItemCls);
        elem[0] && (elem[0].style.opacity = !collapse ? '0' : '1');
    }

    adjustPosition(startIndex, adjustedValue = 0, collapse = false, refresh = false) {
        let prev_index_adjust = "previous_adjust_" + startIndex;
        let listHeight = 0;

        for (let i = 0; i < this.el.nativeElement.children.length; i++) {
            let item = this.el.nativeElement.children[i];
            
            if(i>=startIndex){
                let top = 0 ;

                if (!item.defaultHeight) {//initial setup
                    let elem = item.getElementsByClassName(this.collapsibleItemCls);

                    if (elem[0]) {
                        elem[0].style.transition = 'opacity 300ms cubic-bezier(0.96, 0.01, 1, 0.01)';
                        elem[0].style.opacity = '0';
                    }

                    item.defaultHeight = item.offsetHeight;
                }   
                if(i > 0){
                    let previous = this.el.nativeElement.children[i - 1];
                    top = previous.top + previous.defaultHeight;
                }
                
                if(adjustedValue > 0 && item.top){
                    if(collapse){
                        top = item.top + adjustedValue - ((refresh && item[prev_index_adjust]) || 0);
                        item[prev_index_adjust] = adjustedValue;
                    }else{
                        top = item.top - adjustedValue;
                        item[prev_index_adjust] = 0;
                        delete item[prev_index_adjust];
                    }
                }

                item.style.transform = "translate3d(0, " + top + "px, 0)";
                item.style.position = "absolute";
                item.style['will-change'] = "transform";
                item.top = top;
            }
            listHeight += parseFloat(item.offsetHeight);
        }
        (startIndex > 0) && this.toggleElemVisibility(this.el.nativeElement.children[startIndex - 1], collapse);
        this.el.nativeElement.style.height = listHeight + "px";
        this.el.nativeElement.className += ' enable-animate';
    }
}
