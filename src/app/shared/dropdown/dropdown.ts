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
  @Input() pageSize: number = 10;

  @Input() virtualScroll: boolean = true;
  @Input() itemHeight: number = 34;
  @Input() buffer: number = 5;

  @Input() searchable: boolean = true;
  @Input() allowCreate: boolean = true;

  selected: any = null;
  isOpen = false;

  searchText: string = '';

  visibleCount: number = this.pageSize;

  startIndex = 0;
  endIndex = 0;

  constructor(private elementRef: ElementRef) {}

  toggle() {
    this.isOpen = !this.isOpen;

    if (this.isOpen) {
      this.resetView();
    }
  }

  resetView() {
    this.visibleCount = this.pageSize;
    this.startIndex = 0;
    this.searchText = '';
    this.calculateVisibleItems();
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

  // поиск
  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchText = value.toLowerCase();

    this.visibleCount = this.pageSize;
    this.startIndex = 0;
    this.calculateVisibleItems();
  }

  getFilteredOptions() {
  const source = this.options.slice(0, this.visibleCount);

  if (!this.searchable || !this.searchText) {
    return source;
  }

  return source
    .filter(opt =>
      this.getLabel(opt).toLowerCase().includes(this.searchText)
    )
    .slice(0, this.visibleCount);
}

  // создание нового элемента
  createOption() {
  if (!this.searchable || !this.allowCreate || !this.searchText) return;

  const newItem = this.searchText;

  this.options = [...this.options, newItem];
  this.select(newItem);
  this.searchText = '';
}

  loadMore() {
    if (this.visibleCount < this.options.length) {
      this.visibleCount += this.pageSize;
    }
  }

  onScroll(event: Event) {
    const target = event.target as HTMLElement;

    const threshold = 20;
    if (target.scrollHeight - (target.scrollTop + target.clientHeight) <= threshold) {
      this.loadMore();
    }

    if (!this.virtualScroll) return;

    const scrollTop = target.scrollTop;

    this.startIndex = Math.floor(scrollTop / this.itemHeight) - this.buffer;
    this.startIndex = Math.max(0, this.startIndex);

    this.calculateVisibleItems(target.clientHeight);
  }

  calculateVisibleItems(containerHeight: number = 200) {
    const visibleItems = Math.ceil(containerHeight / this.itemHeight);
    this.endIndex = this.startIndex + visibleItems + this.buffer * 2;
  }

  getVisibleOptions() {
    const source = this.getFilteredOptions();

    if (!this.virtualScroll) return source;

    return source.slice(this.startIndex, this.endIndex);
  }

  getOffsetY(): number {
    return this.startIndex * this.itemHeight;
  }

  getTotalHeight(): number {
    return this.getFilteredOptions().length * this.itemHeight;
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
      if (!Array.isArray(this.selected)) return 'Выберите...';

      return this.selected.map(i => this.getLabel(i)).join(', ');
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