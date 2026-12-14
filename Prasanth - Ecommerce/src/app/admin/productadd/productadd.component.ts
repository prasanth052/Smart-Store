import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { ProductService } from '../../core/product.service';
import { AdminserviceService } from '../service/adminservice.service';
import { PRODUCT_CATEGORIES } from '../../core/product-categories';

@Component({
  selector: 'app-productadd',
  templateUrl: './productadd.component.html',
  styleUrls: ['./productadd.component.scss'],
})
export class ProductaddComponent implements OnInit {
  isBrowser: boolean;
  productForm!: FormGroup;

  // Live calculated values
  calculatedSellingPrice: number = 0;
  calculatedProfit: number = 0;
  calculatedMargin: number = 0;

  // Local Image Upload & URL Toggle
  imageSourceMode: 'upload' | 'url' = 'upload';
  selectedFileName: string = '';
  selectedFileSize: string = '';
  isUploadingLocalFile: boolean = false;
  uploadedImages: string[] = [];
  selectedFilesCount: number = 0;

  // Image previews
  previewImageUrl: string = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

  // The API rejects anything outside its schema enum, so this form offers
  // exactly those values. See core/product-categories.ts.
  categories = PRODUCT_CATEGORIES;

  samplePresets = [
    {
      title: 'Flagship Smartphone',
      brand: 'Samsung',
      category: 'mobile',
      image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80',
      mrp: 129999,
      discount: 10,
      cost: 95000,
      stock: 45
    },
    {
      // Was a headphones preset under an "Audio" category the API has never
      // accepted; swapped for one the schema allows.
      title: 'Running Shoes',
      brand: 'Nike',
      category: 'shoes',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      mrp: 8999,
      discount: 20,
      cost: 5200,
      stock: 60
    },
    {
      title: 'Ultra Gaming Laptop',
      brand: 'ASUS ROG',
      category: 'laptop',
      image: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=800&q=80',
      mrp: 154990,
      discount: 12,
      cost: 115000,
      stock: 18
    }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private productService: ProductService,
    private adminService: AdminserviceService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.initForm();
    this.setupLiveCalculations();
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      productName: ['', [Validators.required, Validators.minLength(3)]],
      brand: ['', Validators.required],
      category: ['mobile', Validators.required],
      sku: [`SKU-${Math.floor(1000 + Math.random() * 9000)}`, Validators.required],
      mrp: [24999, [Validators.required, Validators.min(1)]],
      discount: [15, [Validators.required, Validators.min(0), Validators.max(90)]],
      costPrice: [16000, [Validators.required, Validators.min(1)]],
      stock: [50, [Validators.required, Validators.min(0)]],
      imageUrl: [this.previewImageUrl, Validators.required],
      fullDescription: ['High performance product with genuine brand warranty and next-day express delivery.'],
      isAssured: [true],
      freeShipping: [true],
      isBestSeller: [false]
    });

    this.recalculateFinancials();
  }

  private setupLiveCalculations(): void {
    this.productForm.valueChanges.subscribe(() => {
      this.recalculateFinancials();
    });
  }

  private recalculateFinancials(): void {
    const mrp = Number(this.productForm.get('mrp')?.value) || 0;
    const discount = Number(this.productForm.get('discount')?.value) || 0;
    const cost = Number(this.productForm.get('costPrice')?.value) || 0;

    this.calculatedSellingPrice = Math.max(0, Math.round(mrp - (mrp * discount) / 100));
    this.calculatedProfit = this.calculatedSellingPrice - cost;
    this.calculatedMargin = this.calculatedSellingPrice > 0 ? Math.round((this.calculatedProfit / this.calculatedSellingPrice) * 100) : 0;

    const img = this.productForm.get('imageUrl')?.value;
    if (img && img.trim()) {
      this.previewImageUrl = img.trim();
    }
  }

  setImageSourceMode(mode: 'upload' | 'url'): void {
    this.imageSourceMode = mode;
  }

  // Handle local device image file upload and convert to Base64 (supporting multiple images for Flipkart gallery)
  onFileSelected(event: any): void {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.type.startsWith('image/')) {
        if (f.size <= 5 * 1024 * 1024) {
          validFiles.push(f);
        } else {
          alert(`File "${f.name}" exceeds 5MB and was skipped.`);
        }
      }
    }

    if (validFiles.length === 0) return;

    this.selectedFilesCount = validFiles.length;
    this.selectedFileName = validFiles.length === 1 ? validFiles[0].name : `${validFiles.length} photos selected`;
    this.isUploadingLocalFile = true;

    let loadedCount = 0;
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = reader.result as string;
        this.uploadedImages.push(base64Data);
        loadedCount++;

        if (this.uploadedImages.length === 1 || !this.productForm.get('imageUrl')?.value) {
          this.productForm.patchValue({ imageUrl: base64Data });
          this.previewImageUrl = base64Data;
        }

        if (loadedCount === validFiles.length) {
          this.isUploadingLocalFile = false;
        }
      };
      reader.readAsDataURL(file);
    });
  }

  setPrimaryImage(img: string): void {
    this.previewImageUrl = img;
    this.productForm.patchValue({ imageUrl: img });
  }

  removeUploadedImage(index: number, event?: MouseEvent): void {
    if (event) event.stopPropagation();
    this.uploadedImages.splice(index, 1);
    if (this.uploadedImages.length > 0) {
      this.previewImageUrl = this.uploadedImages[0];
      this.productForm.patchValue({ imageUrl: this.uploadedImages[0] });
      this.selectedFileName = `${this.uploadedImages.length} photos selected`;
    } else {
      this.clearSelectedImage();
    }
  }

  clearSelectedImage(fileInput?: HTMLInputElement): void {
    this.selectedFileName = '';
    this.selectedFileSize = '';
    this.uploadedImages = [];
    this.selectedFilesCount = 0;
    if (fileInput) fileInput.value = '';
    this.productForm.patchValue({ imageUrl: '' });
    this.previewImageUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
  }

  applyPreset(preset: any): void {
    this.imageSourceMode = 'url';
    this.selectedFileName = '';
    this.selectedFileSize = '';
    this.productForm.patchValue({
      productName: preset.title,
      brand: preset.brand,
      category: preset.category,
      imageUrl: preset.image,
      mrp: preset.mrp,
      discount: preset.discount,
      costPrice: preset.cost,
      stock: preset.stock
    });
    this.previewImageUrl = preset.image;
    this.recalculateFinancials();
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      alert('Please fill in all required fields (Product Name, Brand, Price, Stock, Image).');
      return;
    }

    const val = this.productForm.value;
    const newProduct = {
      _id: `prod-custom-${Date.now()}`,
      productName: val.productName.trim(),
      brand: val.brand.trim(),
      category: val.category,
      sku: val.sku.trim(),
      basePrice: Number(val.mrp),
      discount: Number(val.discount),
      finalPrice: this.calculatedSellingPrice,
      costPrice: Number(val.costPrice),
      profit: this.calculatedProfit,
      margin: this.calculatedMargin,
      stock: Number(val.stock),
      stockStatus: Number(val.stock) > 10 ? 'In Stock' : (Number(val.stock) > 0 ? 'Low Stock' : 'Out of Stock'),
      images: this.uploadedImages.length > 0 ? [...this.uploadedImages] : [val.imageUrl.trim()],
      FullDesc: val.fullDescription,
      rating: 4.8,
      numReviews: 12,
      freeShipping: !!val.freeShipping,
      isAssured: !!val.isAssured,
      isBestSeller: !!val.isBestSeller,
      Returanable: true,
      Retrundays: 7
    };

    // 1. Add to client-side master store (accessible offline & throughout UI)
    const created = this.productService.addProduct(newProduct);

    // 2. Persist to MongoDB. A failure here used to be a console warning
    //    behind an unconditional success alert, which is how the wrong
    //    endpoint went unnoticed — say so instead.
    this.adminService.addProduct(newProduct).subscribe({
      next: () => {
        this.productService.refresh();
        alert(`Product "${created.productName}" added successfully!`);
        this.router.navigate(['/admin/prodctmanage']);
      },
      error: (err) => {
        const body = err?.error;
        const detail = Array.isArray(body?.details) && body.details.length
          ? body.details.join(', ')
          : body?.error || body?.message || err?.message || 'Unknown error';
        alert(
          `"${created.productName}" was saved on this device only — the server rejected it:\n\n${detail}`
        );
      }
    });
  }
}
