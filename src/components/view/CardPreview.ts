import { Card } from './Card';
import { ICatalogCard } from './CardCatalog';
import { IActions } from '../../types/index';
import { ensureElement } from '../../utils/utils';
import { categoryMap } from '../../utils/constants';

export interface IPreviewCard extends ICatalogCard {
  description: string;
}

export class CardPreview extends Card implements IPreviewCard {
  protected _category: HTMLElement | null;
  protected _description: HTMLElement;
  protected _button: HTMLButtonElement;
  protected _image: HTMLImageElement;

  constructor(container: HTMLElement, protected actions: IActions) {
    super(container);
    this._category = container.querySelector<HTMLElement>('.card__category');
    this._description = ensureElement<HTMLElement>('.card__text', container);
    this._button = ensureElement<HTMLButtonElement>('.card__button', container);
    this._image = ensureElement<HTMLImageElement>('.card__image', container);

    this._button.addEventListener('click', (event) => {
      event.stopPropagation();
      this.actions.onClick();
    });
  }

  set category(value: string) {
    if (!this._category) return;
    this.setText(this._category, value);
    Object.values(categoryMap).forEach((mod) => this._category!.classList.remove(mod));
    const mod = categoryMap[value];
    if (mod) this._category!.classList.add(mod);
  }

  set description(value: string) {
    this.setText(this._description, value);
  }
  
  set buttonText(value: string) {
    this._button.textContent = value;
  }

  set buttonDisabled(value: boolean) {
    this._button.disabled = value;
  }
  
  set image(value: string) {
    this._image.src = value;
  }
}