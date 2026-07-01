export interface CartItem {
  localId: string;
  dishId: number;
  dishName: string;
  price: number;
  image: string;
  imageUrl?: string;
  quantity: number;
  stock: number;
}
