import { Component } from '../base/Component';
import { IActions } from '../../types/index';
import { ensureElement } from '../../utils/utils';

export class HeaderView extends Component<{}> {
  protected _counter: HTMLElement;
  protected _button: HTMLElement;

  constructor(container: HTMLElement, protected actions: IActions) {
    super(container);
    this._counter = ensureElement<HTMLElement>('.header__basket-counter', container);
    this._button = ensureElement<HTMLElement>('.header__basket', container);
    this._button.addEventListener('click', this.actions.onClick);
  }

  set counter(value: number) {
    this.setText(this._counter, String(value));
  }
}
