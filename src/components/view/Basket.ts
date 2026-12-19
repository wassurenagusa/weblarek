import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';
import { IActions } from '../../types/index';

interface IBasket {
  items: HTMLElement[];
  total: number;
  valid: boolean;
}

export class Basket extends Component<IBasket> {
  protected _list: HTMLElement;
  protected _price: HTMLElement;
  protected _button: HTMLButtonElement;

  constructor(container: HTMLElement, protected actions: IActions) {
    super(container);
    this._list = ensureElement<HTMLElement>('.basket__list', container);
    this._price = ensureElement<HTMLElement>('.basket__price', container);
    this._button = ensureElement<HTMLButtonElement>('.basket__button', container);
    this._button.addEventListener('click', () => this.actions.onClick());
    this.valid = false;
  }

  set items(items: HTMLElement[]) {
    this._list.replaceChildren(...items);
  }

  set total(value: number) {
    this.setText(this._price, `${value} синапсов`);
  }

  set valid(value: boolean) {
    this._button.disabled = !value;
  }
}