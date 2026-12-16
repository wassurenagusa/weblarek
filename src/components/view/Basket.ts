import { Component } from '../base/Component';
import { CardBasket } from './CardBasket';
import { IProduct } from '../../types/index';
import { cloneTemplate, ensureElement } from '../../utils/utils';

interface IBasketActions {
  onRemove: (product: IProduct) => void;
  onOrder: () => void;
}

export class Basket extends Component<IProduct[]> {
  protected _list: HTMLElement;
  protected _price: HTMLElement;
  protected _button: HTMLButtonElement;

  constructor(container: HTMLElement, protected actions: IBasketActions) {
    super(container);
    this._list = ensureElement<HTMLElement>('.basket__list', container);
    this._price = ensureElement<HTMLElement>('.basket__price', container);
    this._button = ensureElement<HTMLButtonElement>('.basket__button', container);
    this._button.addEventListener('click', () => this.actions.onOrder());
  }

  set total(value: number) {
    this.setText(this._price, `${value} синапсов`);
  }

  set valid(value: boolean) {
    this._button.disabled = !value;
  }

  render(items: IProduct[]): HTMLElement {
    this._list.innerHTML = '';
    items.forEach((product, i) => {
      const item = new CardBasket(cloneTemplate('#card-basket'), {
        onClick: () => this.actions.onRemove(product),
      });
      const element = item.render(product);
      item.index = i + 1;
      this._list.append(element);
    });
    return this.container;
  }

  get root(): HTMLElement {
    return this.container;
  }
}