import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from './services/product.service';
import { Product } from './models/product';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-list/product-list.html',
  styleUrls: ['./product-list/product-list.css']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.productService.getProducts().subscribe(data => {
      this.products = data;
    });
  }

  onEdit(product: Product, index: number) {
    this.productService.setEditIndex(index);
  }

  onDelete(index: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(index);
    }
  }
}

