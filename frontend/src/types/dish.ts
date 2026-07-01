export interface Dish {
  id: number;
  name: string;
  price: number;
  image: string;
  imageUrl?: string;
  aiImageCacheUrl?: string;
  aiImageQuery?: string;
  categoryId: number;
  categoryName: string;
  stock: number;
  isAvailable: boolean;
}

export interface Category {
  id: number;
  name: string;
  icon?: string;
  sortOrder: number;
}
