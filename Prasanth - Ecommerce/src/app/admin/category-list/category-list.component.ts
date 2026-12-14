import { Component, OnInit } from '@angular/core';

interface CategoryItem {
  id: string;
  name: string;
  icon: string;
  itemCount: number;
  revenue: number;
  growth: string;
  status: 'Active' | 'Draft';
}

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss'],
})
export class CategoryListComponent implements OnInit {
  categories: CategoryItem[] = [
    { id: 'cat-1', name: 'Mobiles & Tablets', icon: '📱', itemCount: 42, revenue: 1240000, growth: '+22.5%', status: 'Active' },
    { id: 'cat-2', name: 'Electronics & Laptops', icon: '💻', itemCount: 38, revenue: 680000, growth: '+14.2%', status: 'Active' },
    { id: 'cat-3', name: 'Audio & Wearables', icon: '🎧', itemCount: 29, revenue: 390000, growth: '+31.0%', status: 'Active' },
    { id: 'cat-4', name: 'Fashion & Sneakers', icon: '👟', itemCount: 54, revenue: 310000, growth: '+18.8%', status: 'Active' },
    { id: 'cat-5', name: 'Home & Smart Living', icon: '🏠', itemCount: 24, revenue: 225600, growth: '+9.4%', status: 'Active' }
  ];

  isAddingCategory: boolean = false;
  newCatName: string = '';
  newCatIcon: string = '📦';

  ngOnInit(): void {}

  toggleStatus(cat: CategoryItem): void {
    cat.status = cat.status === 'Active' ? 'Draft' : 'Active';
  }

  saveCategory(): void {
    if (!this.newCatName.trim()) {
      alert('Please enter a category name.');
      return;
    }

    this.categories.push({
      id: `cat-${Date.now()}`,
      name: this.newCatName.trim(),
      icon: this.newCatIcon || '📦',
      itemCount: 0,
      revenue: 0,
      growth: 'New',
      status: 'Active'
    });

    this.newCatName = '';
    this.isAddingCategory = false;
    alert('Category created successfully!');
  }
}
