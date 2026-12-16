import { Card, ICardActions } from './Card';
import { IProduct } from '../../types/index';
import { ensureElement } from '../../utils/utils';
import { CDN_URL } from '../../utils/constants';

export class CardPreview extends Card {
  protected _description: HTMLElement;
  protected _button: HTMLButtonElement;
  protected _image: HTMLImageElement;

  constructor(container: HTMLElement, actions?: ICardActions) {
    super(container, actions);
    this._description = ensureElement<HTMLElement>('.card__text', container);
    this._button = ensureElement<HTMLButtonElement>('.card__button', container);
    this._image = ensureElement<HTMLImageElement>('.card__image', container);
    this._button.addEventListener('click', (event) => {
      event.stopPropagation();
      if (this._product && actions) actions.onClick(this._product);
    });
  }

  set description(value: string) {
    this.setText(this._description, value);
  }

  set inCart(value: boolean) {
    this._button.textContent = value ? 'Удалить из корзины' : 'Купить';
    this._button.disabled = false;
  }

  set image(value: string) {
    this._image.src = `${CDN_URL}${value}`;
  }

  render(product: IProduct): HTMLElement {
    super.render(product);
    this.category = product.category;
    this.image = product.image;
    this._button.disabled = product.price === null;
    if (product.price === null) this._button.textContent = 'Недоступно';
    return this.container;
  }
}