import { Component, HostListener, input, output } from '@angular/core';
import { LaureateEntry } from '../../models/nobel.model';
import { formatAwardDate, formatSekCurrency } from '../../utils/nobel-mapper';

@Component({
  selector: 'app-laureate-modal',
  imports: [],
  templateUrl: './laureate-modal.html',
  styleUrl: './laureate-modal.scss',
})
export class LaureateModalComponent {
  readonly laureate = input.required<LaureateEntry>();
  readonly saved = input<boolean>(false);

  readonly closeModal = output<void>();
  readonly toggleSave = output<LaureateEntry>();

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeModal.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal.emit();
    }
  }

  formatCurrency(amount: number): string {
    return formatSekCurrency(amount);
  }

  formatDate(date: string | null): string {
    return formatAwardDate(date);
  }
}
