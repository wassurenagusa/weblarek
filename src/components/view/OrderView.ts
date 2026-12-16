import { Form, IFormActions } from './Form';
import { IOrderForm } from '../../types/index';
import { ensureElement } from '../../utils/utils';

export class OrderView extends Form<IOrderForm> {
  protected _paymentButtons: HTMLButtonElement[];
  protected _address: HTMLInputElement;
  private _payment = '';

  constructor(container: HTMLFormElement, actions?: IFormActions) {
    super(container, actions);
    this._paymentButtons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('.order__buttons .button')
    );
    this._address = ensureElement<HTMLInputElement>('input[name="address"]', container);
  }

  set address(value: string) {
    this._address.value = value;
  }

  set payment(value: string) {
    this._payment = value;
    this._paymentButtons.forEach((button) => {
      button.classList.toggle('button_alt-active', button.name === value);
    });
  }

  get payment(): string {
    return this._payment;
  }

  get paymentButtons(): HTMLButtonElement[] {
    return this._paymentButtons;
  }

  get root(): HTMLElement {
    return this.container;
  }

  clear(): void {
    this.payment = '';
    this.errors = '';
    this.valid = false;
    super.clear();
  }
}