import { Form, IFormActions } from './Form';
import { IBuyer } from '../../types/index';

export class ContactsView extends Form<IBuyer> {
  constructor(container: HTMLFormElement, actions?: IFormActions) {
    super(container, actions);
  }
  
  get root(): HTMLElement {
    return this.container;
  }
}