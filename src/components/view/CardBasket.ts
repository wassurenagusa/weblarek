import { Card, ICardActions } from './Card';
import { ensureElement } from '../../utils/utils';

export class CardBasket extends Card {
  protected _index: HTMLElement;
  protected _button: HTMLButtonElement;

  constructor(container: HTMLElement, actions?: ICardActions) {
    super(container, actions);
    this._index = ensureElement<HTMLElement>('.basket__item-index', container);
    this._button = ensureElement<HTMLButtonElement>('.basket__item-delete', container);
    this._button.addEventListener('click', () => {
      if (this._product && actions) actions.onClick(this._product);
    });
  }

  set index(value: number) {
    this.setText(this._index, String(value));
  }
}