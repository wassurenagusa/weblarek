import './scss/styles.scss';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { CatalogModel } from './components/models/CatalogModel';
import { CartModel } from './components/models/CartModel';
import { BuyerModel, TPayment } from './components/models/BuyerModel';
import { CommunicationLayer } from './components/models/CommunicationLayer';
import { IProduct } from './types/index';
import { API_URL } from './utils/constants';
import { CardPreview } from './components/view/CardPreview';
import { CardCatalog } from './components/view/CardCatalog';
import { ContactsView } from './components/view/ContactsView';
import { SuccessView } from './components/view/SuccessView';
import { Basket } from './components/view/Basket';
import { OrderView } from './components/view/OrderView';
import { Modal } from './components/view/Modal';
import { cloneTemplate, ensureElement } from './utils/utils';

//Событийная шина
const events = new EventEmitter();

//Модели
const catalog = new CatalogModel();
const cart = new CartModel();
const buyer = new BuyerModel();

//Сеть
const api = new Api(API_URL);
const communicationLayer = new CommunicationLayer(api);

//Вью
const modal = new Modal(ensureElement('#modal-container'), events);
const gallery = ensureElement<HTMLElement>('.gallery');
const cardTemplate = ensureElement<HTMLTemplateElement>('#card-catalog');
const previewTemplate = ensureElement<HTMLTemplateElement>('#card-preview');
const basketCounter = ensureElement<HTMLElement>('.header__basket-counter');
const basketTemplate = ensureElement<HTMLTemplateElement>('#basket');
const basketButton = ensureElement<HTMLElement>('.header__basket');
const orderTemplate = ensureElement<HTMLTemplateElement>('#order');
const contactsTemplate = ensureElement<HTMLTemplateElement>('#contacts');
const successTemplate = ensureElement<HTMLTemplateElement>('#success');

const successView = new SuccessView(cloneTemplate(successTemplate), {
  onClick: () => modal.close(),
});

function updateOrderView(): void {
  const errors = buyer.validate();
  orderView.valid = !errors.payment && !errors.address;

  if (errors.payment && errors.address) {
    orderView.errors = '';
  } else {
    orderView.errors = errors.payment ?? errors.address ?? '';
  }
}

function updateContactsValidity(): void {
  const errors = buyer.validate();
  const digits = buyer.getData().phone.replace(/\D/g, '');
  contactsView.valid = !errors.email && digits.length === 11;
}

const basketView = new Basket(cloneTemplate(basketTemplate), {
  onRemove: (product) => {
    cart.removeProduct(product.id);
    events.emit('cart:changed');
  },
  onOrder: () => {
    if (cart.getCount() === 0) return;
    buyer.clear();
    orderView.clear();
    orderView.valid = false;
    modal.content = orderView.root;
    modal.open();
  },
});

const orderView = new OrderView(cloneTemplate(orderTemplate), {
  onInputChange: (_field, value) => {
    buyer.setData({ address: value });
    updateOrderView();
  },
  onSubmit: () => {
    const errors = buyer.validate();
    if (!errors.payment && !errors.address) {
      modal.content = contactsView.root;
      modal.open();
    } else {
      orderView.errors = errors.payment ?? errors.address ?? '';
    }
  },
});

orderView.paymentButtons.forEach((button) => {
  button.addEventListener('click', () => {
    buyer.setData({ payment: button.name as TPayment });
    orderView.payment = button.name;
    orderView.errors = '';
    updateOrderView();
  });
});

const contactsView = new ContactsView(cloneTemplate(contactsTemplate), {
  onInputChange: (field, value) => {
    buyer.setData({ [field]: value });
    updateContactsValidity();
  },
  onSubmit: () => {
    const errors = buyer.validate();
    const digits = buyer.getData().phone.replace(/\D/g, '');
    if (!errors.email && digits.length === 11) {
      communicationLayer.postOrder({
        payment: buyer.getData().payment,
        email: buyer.getData().email,
        phone: digits,
        address: buyer.getData().address,
        total: cart.getTotal(),
        items: cart.getProducts().map((product) => product.id),
      })
        .then(() => {
          successView.total = cart.getTotal();
          modal.content = successView.root;
          modal.open();
          cart.clear();
          buyer.clear();
          events.emit('cart:changed');
        })
        .catch((err) => {
          console.error('Ошибка заказа:', err);
          contactsView.errors = 'Не удалось оформить заказ, попробуйте ещё раз';
        });
    } else {
      contactsView.errors = digits.length !== 11
        ? 'Укажите телефон в формате +7 XXX XXX-XX-XX'
        : (errors.email ?? '');
    }
  },
});

//Превью товара: один экземпляр на всё приложение
const preview = new CardPreview(cloneTemplate(previewTemplate), {
  onClick: (item) => {
    if (cart.hasProduct(item.id)) {
      cart.removeProduct(item.id);
    } else {
      cart.addProduct(item);
    }
    events.emit('cart:changed');
    preview.inCart = cart.hasProduct(item.id);
  },
});

events.on('card:select', (product: IProduct) => {
  preview.inCart = cart.hasProduct(product.id);
  modal.content = preview.render(product);
  modal.open();
});

events.on('cart:changed', () => {
  basketCounter.textContent = String(cart.getCount());
  basketView.render(cart.getProducts());
  basketView.total = cart.getTotal();
  basketView.valid = cart.getCount() > 0;
});

basketButton.addEventListener('click', () => {
  modal.content = basketView.root;
  modal.open();
});

//Рендер витрины
function renderCatalog(items: IProduct[]): void {
  gallery.innerHTML = '';
  items.forEach((product) => {
    const card = new CardCatalog(cloneTemplate(cardTemplate), {
      onClick: (item) => events.emit('card:select', item),
    });
    gallery.append(card.render(product));
  });
}

//Загрузка каталога с сервера
communicationLayer.getProducts()
  .then((data) => {
    catalog.setProducts(data.items);
    renderCatalog(catalog.getProducts());
  })
  .catch((err) => {
    console.error('Ошибка загрузки каталога:', err);
    gallery.textContent = 'Не удалось загрузить каталог. Попробуйте обновить страницу';
  });