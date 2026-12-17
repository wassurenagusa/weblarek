import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';

export class CatalogView extends Component<HTMLElement[]> {
  protected _list: HTMLElement;

  constructor(container: HTMLElement) {
    super(container);
    this._list = container.classList.contains('gallery')
      ? container
      : ensureElement<HTMLElement>('.gallery', container);
  }

  set items(items: HTMLElement[]) {
    this._list.replaceChildren(...items);
  }

  set error(value: string) {
    this.setText(this._list, value);
  }
}
