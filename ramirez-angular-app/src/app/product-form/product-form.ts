import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from './services/product.service';
import { Product } from './models/product';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-form/product-form.html',
  styleUrls: ['./product-form/product-form.css']
})
export class ProductFormComponent implements OnInit {
  product: Product = {
    name: '',
    price: 0,
    quantity: 0,
    category: ''
  };

  isEditing = false;
  editingIndex: number | null = null;

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.productService.editIndex$.subscribe(idx => {
      if (idx !== null) {
        const product = this.productService.getProductByIndex(idx);
        if (product) {
          this.product = { ...product };
          this.isEditing = true;
          this.editingIndex = idx;
        }
      }
    });
  }

  saveProduct() {
    if (!this.product.name || this.product.price <= 0) return;

    if (this.isEditing && this.editingIndex !== null) {
      this.productService.updateProduct(this.editingIndex, { ...this.product });
    } else {
      this.productService.addProduct({ ...this.product });
    }

    this.resetForm();
  }

  cancelEdit() {
    this.resetForm();
  }

  private resetForm() {
    this.product = { name: '', price: 0, quantity: 0, category: '' };
    this.isEditing = false;
    this.editingIndex = null;
    this.productService.setEditIndex(null);
  }
}
