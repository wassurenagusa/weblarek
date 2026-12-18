import { Card, ICard } from './Card';
import { IActions } from '../../types/index';
import { ensureElement } from '../../utils/utils';
import { categoryMap } from '../../utils/constants';

export interface ICatalogCard extends ICard {
  category: string;
  image: string;
}

export class CardCatalog extends Card implements ICatalogCard {
  protected _category: HTMLElement | null;
  protected _image: HTMLImageElement;

  constructor(container: HTMLElement, protected actions: IActions) {
    super(container);
    this._category = container.querySelector<HTMLElement>('.card__category');
    this._image = ensureElement<HTMLImageElement>('.card__image', container);
    container.addEventListener('click', () => this.actions.onClick());
  }

  set category(value: string) {
    if (!this._category) return;
    this.setText(this._category, value);
    Object.values(categoryMap).forEach((mod) => this._category!.classList.remove(mod));
    const mod = categoryMap[value];
    if (mod) this._category!.classList.add(mod);
  }

  set image(value: string) {
    this._image.src = value;
  }
}