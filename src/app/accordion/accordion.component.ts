import { trigger, state, style, transition, animate } from '@angular/animations';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  Input,
  OnDestroy,
  QueryList,
} from '@angular/core';
import { AccordionItem } from './directives/accordion-item.directive';
import { memoize } from 'lodash-es';
import { map } from 'rxjs/operators';
import { merge, of, Subscription } from 'rxjs';

@Component({
  selector: 'accordion',
  templateUrl: './accordion.component.html',
  styleUrls: ['./accordion.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('contentExpansion', [
      state('expanded', style({ height: '*', opacity: 1, visibility: 'visible' })),
      state('collapsed', style({ height: '0px', opacity: 0, visibility: 'hidden' })),
      transition('expanded <=> collapsed', animate('200ms cubic-bezier(.37,1.04,.68,.98)')),
    ]),
  ],
})
export class AccordionComponent implements AfterViewInit, OnDestroy {
  expanded = new Set<number>([0]);
  @Input() collapsing = false;
  private itemsSubscription?: Subscription;

  @ContentChildren(AccordionItem) items!: QueryList<AccordionItem>;

  constructor(private readonly cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    this.itemsSubscription = merge(this.items.changes, of(this.items))
      .pipe(map(() => this.items.toArray()))
      .subscribe((accordionItems) => {
        accordionItems.forEach((item, index) => {
          if (item.expanded) {
            this.expanded.add(index);
          }
        });
        this.cdr.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.itemsSubscription?.unsubscribe();
  }

  getToggleState = memoize((index: number) => {
    return this.toggleState.bind(this, index);
  });

  toggleState = (index: number): void => {
    const item = this.items.get(index);
    if (!item || item.disabled) {
      return;
    }

    if (this.expanded.has(index)) {
      this.expanded.delete(index);
    } else {
      if (this.collapsing) {
        this.expanded.clear();
      }
      this.expanded.add(index);
    }
    this.cdr.markForCheck();
  };
}
