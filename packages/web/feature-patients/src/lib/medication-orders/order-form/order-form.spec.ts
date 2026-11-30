import { signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { type FieldTree, form, required } from '@angular/forms/signals';
import type { NewMedicationOrder } from '@org/models';
import { axe } from 'vitest-axe';
import { ORDER_FIELDS, OrderForm } from './order-form';

describe('OrderForm', () => {
  let fixture: ComponentFixture<OrderForm>;
  let element: HTMLElement;
  let model: WritableSignal<NewMedicationOrder>;
  let order: FieldTree<NewMedicationOrder>;

  beforeEach(() => {
    model = signal({ drug: '', dose: '1 g', route: '', frequency: '' });
    order = TestBed.runInInjectionContext(() =>
      form(model, (path) => {
        required(path.drug, { message: 'Drug is needed' });
      }),
    );
    fixture = TestBed.createComponent(OrderForm);
    fixture.componentRef.setInput('order', order);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  function input(key: string): HTMLInputElement {
    const found = element.querySelector<HTMLInputElement>(`#order-${key}`);
    if (!found) throw new Error(`No input for ${key}`);
    return found;
  }

  function button(name: string): HTMLButtonElement {
    const found = [...element.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === name,
    );
    if (!found) throw new Error(`No button named ${name}`);
    return found;
  }

  const errors = () =>
    [...element.querySelectorAll('.orders-error')].map((error) => [
      error.id,
      error.textContent?.trim(),
    ]);

  describe('the fields', () => {
    it.each(ORDER_FIELDS)(
      'labels $key as $label',
      ({ key, label, placeholder }) => {
        expect(input(key).labels?.[0].textContent).toBe(label);
        expect(input(key).placeholder).toBe(placeholder);
      },
    );

    it('show the order, and follow it', () => {
      expect(input('dose').value).toBe('1 g');

      model.update((value) => ({ ...value, dose: '500 mg' }));
      fixture.detectChanges();

      expect(input('dose').value).toBe('500 mg');
    });

    it('write what is typed to the order', () => {
      input('route').value = 'Oral';
      input('route').dispatchEvent(new Event('input'));

      expect(model()).toEqual({
        drug: '',
        dose: '1 g',
        route: 'Oral',
        frequency: '',
      });
    });
  });

  describe('errors', () => {
    it('are not shown on fields the user has not touched', () => {
      expect(order.drug().invalid()).toBe(true);
      expect(errors()).toEqual([]);
      expect(input('drug').hasAttribute('aria-invalid')).toBe(false);
      expect(input('drug').hasAttribute('aria-describedby')).toBe(false);
    });

    it('are shown, and described on the input, once touched', () => {
      input('drug').dispatchEvent(new Event('blur'));
      fixture.detectChanges();

      expect(errors()).toEqual([['order-drug-error', 'Drug is needed']]);
      expect(input('drug').getAttribute('aria-invalid')).toBe('true');
      expect(input('drug').getAttribute('aria-describedby')).toBe(
        'order-drug-error',
      );
    });

    it('are not shown on a touched field that is valid', () => {
      input('dose').dispatchEvent(new Event('blur'));
      fixture.detectChanges();

      expect(errors()).toEqual([]);
      expect(input('dose').hasAttribute('aria-invalid')).toBe(false);
    });
  });

  it('reports placing the order and stops the browser submitting the form', () => {
    const placeOrder = vi.fn();
    const simulateRetry = vi.fn();
    fixture.componentInstance.placeOrder.subscribe(placeOrder);
    fixture.componentInstance.simulateRetry.subscribe(simulateRetry);
    const submit = new Event('submit', { cancelable: true });

    element.querySelector('form')?.dispatchEvent(submit);

    expect(placeOrder).toHaveBeenCalledOnce();
    expect(simulateRetry).not.toHaveBeenCalled();
    expect(submit.defaultPrevented).toBe(true);
  });

  it('reports simulating a retry, without placing the order itself', () => {
    const placeOrder = vi.fn();
    const simulateRetry = vi.fn();
    fixture.componentInstance.placeOrder.subscribe(placeOrder);
    fixture.componentInstance.simulateRetry.subscribe(simulateRetry);

    button('Simulate timeout and retry').click();

    expect(simulateRetry).toHaveBeenCalledOnce();
    expect(placeOrder).not.toHaveBeenCalled();
  });

  it.each(['Place order', 'Simulate timeout and retry'])(
    'marks %s as disabled while sending, but keeps it focusable',
    (name) => {
      expect(button(name).hasAttribute('aria-disabled')).toBe(false);

      fixture.componentRef.setInput('sending', true);
      fixture.detectChanges();

      expect(button(name).getAttribute('aria-disabled')).toBe('true');
      expect(button(name).disabled).toBe(false);
    },
  );

  it('has no accessibility violations, with and without an error', async () => {
    expect(await axe(element)).toHaveNoViolations();

    input('drug').dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(await axe(element)).toHaveNoViolations();
  });
});
