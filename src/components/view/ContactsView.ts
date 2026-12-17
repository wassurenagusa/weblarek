import { Form, IFormActions } from './Form';
import { IBuyer } from '../../types/index';
import { ensureElement } from '../../utils/utils';

export class ContactsView extends Form<IBuyer> {
  protected _email: HTMLInputElement;
  protected _phone: HTMLInputElement;

  constructor(container: HTMLFormElement, actions?: IFormActions) {
    super(container, actions);
    this._email = ensureElement<HTMLInputElement>('input[name="email"]', container);
    this._phone = ensureElement<HTMLInputElement>('input[name="phone"]', container);
  }

  set email(value: string) {
    this._email.value = value;
  }

  set phone(value: string) {
    this._phone.value = value;
  }
}