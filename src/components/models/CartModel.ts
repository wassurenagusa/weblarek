import { IProduct } from '../../types/index';
import { EventEmitter } from '../base/Events';

export class CartModel {
  private items: IProduct[];

  constructor (protected events: EventEmitter) {
    this.items = [];
  }

  addProduct(product: IProduct): void {
    if (!this.hasProduct(product.id)) {
      this.items.push(product);
    }
    this.events.emit('cart:changed');
  }

  //удаляет товар из корзины по идентификатору
  removeProduct(id: string): void {
    this.items = this.items.filter(product => product.id !== id);
    this.events.emit('cart:changed');
  }

  //возвращает список товаров в корзине
  getProducts(): IProduct[] {
    return this.items;
  }

  //возвращает количество товаров
  getCount(): number {
    return this.items.length;
  }

  //возвращает сумму стоимостей товаров
  getTotal(): number {
    return this.items.reduce((total, product) => total + (product.price ?? 0), 0);
  }

  //проверяет наличие товара в корзине
  hasProduct(id: string): boolean {
    return this.items.some(product => product.id === id);
  }

  // очищает корзину
  clear(): void {
    this.items = [];
    this.events.emit('cart:changed');
  }
}