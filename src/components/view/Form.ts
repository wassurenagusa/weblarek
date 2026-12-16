import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';

export interface IFormActions {
  onInputChange?: (field: string, value: string) => void;
  onSubmit?: () => void;
}

export class Form<T> extends Component<T> {
  protected _submit: HTMLButtonElement;
  protected _errors: HTMLElement;

  constructor(container: HTMLFormElement, protected actions?: IFormActions) {
    super(container);

    this._submit = ensureElement<HTMLButtonElement>('button[type="submit"]', container);
    this._errors = ensureElement<HTMLElement>('.form__errors', container);

    container.addEventListener('submit', (e) => {
      e.preventDefault();
      this.actions?.onSubmit?.();
    });

    container.querySelectorAll('input').forEach((input) => {
      input.addEventListener('input', () => {
        this.actions?.onInputChange?.(input.name, input.value);
      });
    });
  }

  set valid(value: boolean) {
    this._submit.disabled = !value;
  }

  set errors(value: string) {
    this.setText(this._errors, value);
  }

  clear() {
    (this.container as HTMLFormElement).reset();
    this.valid = false;
    this.errors = '';
  }
}