import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Recalcular Precio - Signals');

  quantity = signal(1);
  price = signal(100);

  total = computed(() => {
    return this.price() * this.quantity();
  });

  plus() {
    this.quantity.update(value => value + 1);
  }

  minus() {
    this.quantity.update(value => Math.max(0, value - 1));
  }

  setQuantity(value: number) {
    this.quantity.set(value);
  }

  setPrice(value: number) {
    this.price.set(value);
  }

  reset() {
    this.quantity.set(1);
    this.price.set(100);
  }
}