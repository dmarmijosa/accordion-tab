import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AccordionComponent } from './accordion.component';
import { AccordionModule } from './accordion.module';

@Component({
  template: `
    <accordion [collapsing]="collapsing">
      <accordion-item title="First" [expanded]="true"><ng-template accordionContent>First body</ng-template></accordion-item>
      <accordion-item title="Second"><ng-template accordionContent>Second body</ng-template></accordion-item>
      <accordion-item title="Disabled" [disabled]="true"><ng-template accordionContent>Disabled body</ng-template></accordion-item>
      <accordion-item title="Custom" [disabled]="true">
        <ng-template accordionHeader let-toggle="toggle"><button class="custom" (click)="toggle()">Custom</button></ng-template>
        <ng-template accordionContent>Custom body</ng-template>
      </accordion-item>
    </accordion>
  `
})
class TestHostComponent {
  collapsing = false;
}

describe('AccordionComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let accordion: AccordionComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccordionModule],
      declarations: [TestHostComponent]
    }).compileComponents();
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    accordion = fixture.debugElement.query(By.directive(AccordionComponent)).componentInstance;
  });

  function buttons(): HTMLButtonElement[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.accordion__toggle-btn'));
  }

  function panels(): HTMLElement[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.accordion__content'));
  }

  it('keeps expansion semantics consistent with the header', () => {
    expect(buttons()[0].getAttribute('aria-expanded')).toBe('true');
    expect(panels()[0].getAttribute('aria-hidden')).toBe('false');
    expect(panels()[0].classList.contains('expanded')).toBeTrue();
    buttons()[0].click();
    fixture.detectChanges();
    expect(buttons()[0].getAttribute('aria-expanded')).toBe('false');
    expect(panels()[0].getAttribute('aria-hidden')).toBe('true');
  });

  it('supports multiple open panels and exclusive mode', () => {
    buttons()[1].click();
    fixture.detectChanges();
    expect(accordion.expanded.has(0)).toBeTrue();
    expect(accordion.expanded.has(1)).toBeTrue();
    buttons()[1].click();
    fixture.detectChanges();
    fixture.componentInstance.collapsing = true;
    fixture.detectChanges();
    buttons()[1].click();
    fixture.detectChanges();
    expect(Array.from(accordion.expanded)).toEqual([1]);
  });

  it('rejects disabled and nonexistent indices including custom toggles', () => {
    expect(buttons()[2].disabled).toBeTrue();
    buttons()[2].click();
    fixture.nativeElement.querySelector('.custom').click();
    accordion.toggleState(99);
    fixture.detectChanges();
    expect(Array.from(accordion.expanded)).toEqual([0]);
  });
});
