import { Card, ICardActions } from './Card';
import { IProduct } from '../../types/index';
import { ensureElement } from '../../utils/utils';
import { CDN_URL } from '../../utils/constants';

export class CardCatalog extends Card {
  protected _image: HTMLImageElement;

  constructor(container: HTMLElement, actions?: ICardActions) {
    super(container, actions);
    this._image = ensureElement<HTMLImageElement>('.card__image', container);
  }

  set image(value: string) {
    this._image.src = `${CDN_URL}${value}`;
  }

  render(product: IProduct): HTMLElement {
    super.render(product);
    this.category = product.category;
    this.image = product.image;
    return this.container;
  }
}