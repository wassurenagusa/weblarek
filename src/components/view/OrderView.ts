import { Form, IFormActions } from './Form';
import { IOrderForm } from '../../types/index';
import { ensureElement } from '../../utils/utils';

export class OrderView extends Form<IOrderForm> {
  protected _paymentButtons: HTMLButtonElement[];
  protected _address: HTMLInputElement;

  constructor(container: HTMLFormElement, actions?: IFormActions) {
    super(container, actions);
    this._paymentButtons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('.order__buttons .button')
    );
    this._address = ensureElement<HTMLInputElement>('input[name="address"]', container);

    this._paymentButtons.forEach((button) => {
      button.addEventListener('click', () => {
        this.actions?.onInputChange?.('payment', button.name);
      });
    });
  }

  set address(value: string) {
    this._address.value = value;
  }

  set payment(value: string) {
    this._paymentButtons.forEach((button) => {
      button.classList.toggle('button_alt-active', button.name === value);
    });
  }
}