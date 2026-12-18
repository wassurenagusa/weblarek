import { IProduct } from '../../types/index';
import { EventEmitter } from '../base/Events';

export class CatalogModel {
    private items: IProduct[];
    private selectedProduct: IProduct | null;

    constructor (protected events: EventEmitter) {
      this.items = [];
      this.selectedProduct = null;
    }

    setProducts(items: IProduct[]): void {
      this.items = items;
      this.events.emit('catalog:changed');
    }

    getProducts(): IProduct[] {
      return this.items;
    }

    getProduct(id: string): IProduct | undefined {
      return this.items.find(item => item.id === id);
    }

    setSelectedProduct(product: IProduct): void {
      this.selectedProduct = product;
      this.events.emit('card:selected', product);
    }

    getSelectedProduct(): IProduct | null {
      return this.selectedProduct;
    }
}