import { Component } from '../base/Component';
import { IProduct } from '../../types';
import { ensureElement } from '../../utils/utils';
import { categoryMap } from '../../utils/constants';

export interface ICardActions {
  onClick: (product: IProduct) => void;
}

export class Card extends Component<IProduct> {
  protected _title: HTMLElement;
  protected _price: HTMLElement;
  protected _category: HTMLElement | null;
  protected _product: IProduct | null = null;

  constructor(container: HTMLElement, actions?: ICardActions) {
    super(container);

    this._title = ensureElement<HTMLElement>('.card__title', container);
    this._price = ensureElement<HTMLElement>('.card__price', container);
    this._category = container.querySelector<HTMLElement>('.card__category');

    container.addEventListener('click', () => {
      if (this._product && actions) {
        actions.onClick(this._product);
      }
    });
  }

  set title(value: string) {
    this.setText(this._title, value);
  }
  
  set price(value: number | null) {
    this.setText(this._price, value ? `${value} синапсов` : 'Бесценно');
  }

  set category(value: string) {
    if (!this._category) return;
    this.setText(this._category, value);
    Object.values(categoryMap).forEach((mod) => this._category!.classList.remove(mod));
    const mod = categoryMap[value];
    if (mod) this._category!.classList.add(mod);
  }

  render(product: IProduct): HTMLElement {
    this._product = product;
    this.title = product.title;
    this.price = product.price;
    return this.container;
  }
}
