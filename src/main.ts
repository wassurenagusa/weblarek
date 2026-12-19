import './scss/styles.scss';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { CatalogModel } from './components/models/CatalogModel';
import { CartModel } from './components/models/CartModel';
import { BuyerModel } from './components/models/BuyerModel';
import { CommunicationLayer } from './components/models/CommunicationLayer';
import { IBuyer, IProduct } from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { CardCatalog } from './components/view/CardCatalog';
import { CardPreview } from './components/view/CardPreview';
import { CardBasket } from './components/view/CardBasket';
import { Basket } from './components/view/Basket';
import { OrderView } from './components/view/OrderView';
import { ContactsView } from './components/view/ContactsView';
import { SuccessView } from './components/view/SuccessView';
import { Catalog } from './components/view/Catalog';
import { Header } from './components/view/Header';
import { Modal } from './components/view/Modal';
import { cloneTemplate, ensureElement } from './utils/utils';

// Событийная шина
const events = new EventEmitter();

// Сеть и модели
const api = new Api(API_URL);
const communicationLayer = new CommunicationLayer(api);
const catalog = new CatalogModel(events);
const cart = new CartModel(events);
const buyer = new BuyerModel(events);

// Вью
const modal = new Modal(ensureElement('#modal-container'), events);
const galleryView = new Catalog(ensureElement('.gallery'));
const headerView = new Header(ensureElement('.header'), {
  onClick: () => events.emit('basket:open'),
});

const cardTemplate = ensureElement<HTMLTemplateElement>('#card-catalog');
const cardBasketTemplate = ensureElement<HTMLTemplateElement>('#card-basket');
const previewTemplate = ensureElement<HTMLTemplateElement>('#card-preview');
const basketTemplate = ensureElement<HTMLTemplateElement>('#basket');
const orderTemplate = ensureElement<HTMLTemplateElement>('#order');
const contactsTemplate = ensureElement<HTMLTemplateElement>('#contacts');
const successTemplate = ensureElement<HTMLTemplateElement>('#success');

const basketView = new Basket(cloneTemplate(basketTemplate), {
  onClick: () => events.emit('basket:order'),
});

const orderView = new OrderView(cloneTemplate(orderTemplate), {
  onInputChange: (field, value) => {
    events.emit('buyer:input', { [field]: value } as Partial<IBuyer>);
  },
  onSubmit: () => events.emit('order:submit'),
});

const contactsView = new ContactsView(cloneTemplate(contactsTemplate), {
  onInputChange: (field, value) => {
    events.emit('buyer:input', { [field]: value } as Partial<IBuyer>);
  },
  onSubmit: () => events.emit('contacts:submit'),
});

const successView = new SuccessView(cloneTemplate(successTemplate), {
  onClick: () => events.emit('success:close'),
});

const preview = new CardPreview(cloneTemplate(previewTemplate), {
  onClick: () => events.emit('preview:toggle'),
});

events.on('buyer:input', (data: Partial<IBuyer>) => {
  buyer.setData(data);
});

events.on('catalog:changed', () => {
  galleryView.items = catalog.getProducts().map((product) => {
    const card = new CardCatalog(cloneTemplate(cardTemplate), {
      onClick: () => events.emit('card:select', product),
    });
    return card.render(product);
  });
});

communicationLayer.getProducts()
  .then((data) => {
    const products = data.items.map((item) => ({
      ...item,
      image: `${CDN_URL}${item.image}`,
    }));
    catalog.setProducts(products);
  })
  .catch((err) => {
    console.error('Ошибка загрузки каталога:', err);
    galleryView.error = 'Не удалось загрузить каталог. Попробуйте обновить страницу';
  });

events.on('card:select', (product: IProduct) => {
  catalog.setSelectedProduct(product);
});

events.on('card:selected', (product: IProduct) => {
  preview.buttonText = cart.hasProduct(product.id) ? 'Удалить из корзины' : 'Купить';
  preview.buttonDisabled = product.price === null;
  modal.content = preview.render(product);
  modal.open();
});

events.on('preview:toggle', () => {
  const product = catalog.getSelectedProduct();
  if (!product) return;
  if (cart.hasProduct(product.id)) {
    cart.removeProduct(product.id);
  } else {
    cart.addProduct(product);
  }
  modal.close();
});

// Корзина
events.on('cart:changed', () => {
  headerView.counter = cart.getCount();
  basketView.items = cart.getProducts().map((product, index) => {
    const card = new CardBasket(cloneTemplate(cardBasketTemplate), {
      onClick: () => events.emit('basket:remove', product),
    });
    card.index = index + 1;
    return card.render(product);
  });
  basketView.total = cart.getTotal();
  basketView.valid = cart.getCount() > 0;
});

events.on('basket:open', () => {
  modal.content = basketView.render({});
  modal.open();
});

events.on('basket:remove', (product: IProduct) => {
  cart.removeProduct(product.id);
});

events.on('basket:order', () => {
  modal.content = orderView.render({});
  modal.open();
});

events.on('buyer:changed', () => {
  const buyerData = buyer.getData();
  const errors = buyer.validate();

  orderView.address = buyerData.address;
  orderView.payment = buyerData.payment;
  orderView.valid = !errors.payment && !errors.address;
  orderView.errors = errors.payment ?? errors.address ?? '';

  contactsView.email = buyerData.email;
  contactsView.phone = buyerData.phone;
  contactsView.valid = !errors.email && !errors.phone;
});

events.on('order:submit', () => {
  modal.content = contactsView.render({});
  modal.open();
});

events.on('contacts:submit', () => {
  const buyerData = buyer.getData();

  communicationLayer.postOrder({
    payment: buyerData.payment,
    email: buyerData.email,
    phone: buyerData.phone,
    address: buyerData.address,
    total: cart.getTotal(),
    items: cart.getProducts().map((product) => product.id),
  })
    .then((response) => {
      successView.total = response.total;
      modal.content = successView.render({});
      modal.open();
      cart.clear();
      buyer.clear();
    })
    .catch((err) => {
      console.error('Ошибка заказа:', err);
      contactsView.errors = 'Не удалось оформить заказ, попробуйте ещё раз';
    });
});

events.on('success:close', () => {
  modal.close();
});