import { Card } from './Card';
import { IActions } from '../../types/index';
import { ensureElement } from '../../utils/utils';

export class CardBasket extends Card {
  protected _index: HTMLElement;
  protected _button: HTMLButtonElement;

  constructor(container: HTMLElement, protected actions: IActions) {
    super(container);
    this._index = ensureElement<HTMLElement>('.basket__item-index', container);
    this._button = ensureElement<HTMLButtonElement>('.basket__item-delete', container);
    this._button.addEventListener('click', this.actions.onClick);
  }

  set index(value: number) {
    this.setText(this._index, String(value));
  }
}