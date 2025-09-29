import { Cart, CartItem, Product } from '../types';
import { authService } from './auth';

const CARTS_KEY = 'ecommerce_carts';

export const cartService = {
  // Get current user's cart
  getCurrentCart: (): Cart | null => {
    const user = authService.getCurrentUser();
    if (!user) return null;

    const carts: Cart[] = JSON.parse(localStorage.getItem(CARTS_KEY) || '[]');
    return carts.find(cart => cart.userId === user.id) || null;
  },

  // Create or get cart for current user
  initializeCart: (): Cart => {
    const user = authService.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    let cart = cartService.getCurrentCart();
    
    if (!cart) {
      cart = {
        id: Date.now().toString(),
        userId: user.id,
        items: [],
        total: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const carts: Cart[] = JSON.parse(localStorage.getItem(CARTS_KEY) || '[]');
      carts.push(cart);
      localStorage.setItem(CARTS_KEY, JSON.stringify(carts));
    }

    return cart;
  },

  // Add item to cart
  addToCart: (product: Product, quantity: number = 1): Cart => {
    const cart = cartService.initializeCart();
    const existingItemIndex = cart.items.findIndex(item => item.product.id === product.id);

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({ product, quantity });
    }

    cart.total = cart.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    cart.updatedAt = new Date().toISOString();

    cartService.saveCart(cart);
    return cart;
  },

  // Update item quantity
  updateQuantity: (productId: string, quantity: number): Cart => {
    const cart = cartService.getCurrentCart();
    if (!cart) throw new Error('Cart not found');

    if (quantity <= 0) {
      return cartService.removeFromCart(productId);
    }

    const itemIndex = cart.items.findIndex(item => item.product.id === productId);
    if (itemIndex >= 0) {
      cart.items[itemIndex].quantity = quantity;
      cart.total = cart.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      cart.updatedAt = new Date().toISOString();
      cartService.saveCart(cart);
    }

    return cart;
  },

  // Remove item from cart
  removeFromCart: (productId: string): Cart => {
    const cart = cartService.getCurrentCart();
    if (!cart) throw new Error('Cart not found');

    cart.items = cart.items.filter(item => item.product.id !== productId);
    cart.total = cart.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    cart.updatedAt = new Date().toISOString();

    cartService.saveCart(cart);
    return cart;
  },

  // Clear cart
  clearCart: (): void => {
    const user = authService.getCurrentUser();
    if (!user) return;

    const carts: Cart[] = JSON.parse(localStorage.getItem(CARTS_KEY) || '[]');
    const filteredCarts = carts.filter(cart => cart.userId !== user.id);
    localStorage.setItem(CARTS_KEY, JSON.stringify(filteredCarts));
  },

  // Save cart to localStorage
  saveCart: (cart: Cart): void => {
    const carts: Cart[] = JSON.parse(localStorage.getItem(CARTS_KEY) || '[]');
    const index = carts.findIndex(c => c.id === cart.id);
    
    if (index >= 0) {
      carts[index] = cart;
    } else {
      carts.push(cart);
    }
    
    localStorage.setItem(CARTS_KEY, JSON.stringify(carts));
  }
};