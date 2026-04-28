import { Component, Input, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dropdown.html',
  styleUrls: ['./dropdown.css']
})
export class DropdownComponent {
  @Input() options: any[] = [];
  @Input() labelKey: string | null = null;
  @Input() multiple: boolean = false;
  @Input() pageSize: number = 5;

  selected: any = null;
  isOpen = false;

  visibleCount: number = this.pageSize;

  constructor(private elementRef: ElementRef) {}

  toggle() {
    this.isOpen = !this.isOpen;

    if (this.isOpen) {
      this.visibleCount = this.pageSize;
    }
  }

  select(option: any) {
    if (this.multiple) {
      if (!Array.isArray(this.selected)) {
        this.selected = [];
      }

      const index = this.selected.indexOf(option);

      if (index > -1) {
        this.selected.splice(index, 1);
      } else {
        this.selected.push(option);
      }
    } else {
      this.selected = option;
      this.isOpen = false;
    }
  }

  getVisibleOptions() {
    return this.options.slice(0, this.visibleCount);
  }

  loadMore() {
    if (this.visibleCount < this.options.length) {
      this.visibleCount += this.pageSize;
    }
  }

  onScroll(event: Event) {
    const target = event.target as HTMLElement;

    const threshold = 20; 
    const position = target.scrollTop + target.clientHeight;
    const height = target.scrollHeight;

    if (height - position <= threshold) {
      this.loadMore();
    }
  }

  getLabel(option: any): string {
    if (!option) return '';

    if (this.labelKey && typeof option === 'object') {
      return option[this.labelKey];
    }

    return String(option);
  }

  isSelected(option: any): boolean {
    if (this.multiple) {
      return Array.isArray(this.selected) && this.selected.includes(option);
    }

    return this.selected === option;
  }

  getDisplayValue(): string {
    if (!this.selected) return 'Выберите...';

    if (this.multiple) {
      if (!Array.isArray(this.selected) || this.selected.length === 0) {
        return 'Выберите...';
      }

      return this.selected.map(item => this.getLabel(item)).join(', ');
    }

    return this.getLabel(this.selected);
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    this.isOpen = false;
  }
}