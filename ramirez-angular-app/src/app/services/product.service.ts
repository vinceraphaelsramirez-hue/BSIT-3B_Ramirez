import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private products$ = new BehaviorSubject<Product[]>([]);
  
  getProducts() {
    return this.products$.asObservable();
  }

  addProduct(product: Product) {
    const current = this.products$.value;
    this.products$.next([...current, product]);
  }

  getProductByIndex(index: number): Product | null {
    return this.products$.value[index] || null;
  }

  updateProduct(index: number, updatedProduct: Product) {
    const current = [...this.products$.value];
    current[index] = updatedProduct;
    this.products$.next(current);
  }

  deleteProduct(index: number) {
    const current = [...this.products$.value];
    current.splice(index, 1);
    this.products$.next(current);
  }

  private editIndexSubject = new BehaviorSubject<number | null>(null);
  editIndex$ = this.editIndexSubject.asObservable();

  setEditIndex(index: number | null) {
    this.editIndexSubject.next(index);
  }
}
