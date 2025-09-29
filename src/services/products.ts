import { Product } from '../types';

const PRODUCTS_KEY = 'ecommerce_products';

// Initialize default products
const initializeProducts = () => {
  const existingProducts = localStorage.getItem(PRODUCTS_KEY);
  if (!existingProducts) {
    const defaultProducts: Product[] = [
      {
        id: '1',
        name: 'Wireless Headphones',
        description: 'Premium wireless headphones with noise cancellation and superior sound quality.',
        price: 199.99,
        image: 'https://images.pexels.com/photos/3587478/pexels-photo-3587478.jpeg?auto=compress&cs=tinysrgb&w=500',
        stock: 25,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Smart Watch',
        description: 'Advanced fitness tracking smartwatch with heart rate monitoring and GPS.',
        price: 299.99,
        image: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=500',
        stock: 15,
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Laptop Stand',
        description: 'Ergonomic aluminum laptop stand for better posture and workspace organization.',
        price: 79.99,
        image: 'https://images.pexels.com/photos/4158/apple-iphone-smartphone-desk.jpg?auto=compress&cs=tinysrgb&w=500',
        stock: 40,
        createdAt: new Date().toISOString()
      },
      {
        id: '4',
        name: 'Wireless Charger',
        description: 'Fast wireless charging pad compatible with all Qi-enabled devices.',
        price: 39.99,
        image: 'https://images.pexels.com/photos/4526417/pexels-photo-4526417.jpeg?auto=compress&cs=tinysrgb&w=500',
        stock: 60,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(defaultProducts));
  }
};

export const productsService = {
  // Initialize products on first load
  init: () => {
    initializeProducts();
  },

  // Get all products
  getAllProducts: (): Product[] => {
    return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
  },

  // Get product by ID
  getProductById: (id: string): Product | null => {
    const products = productsService.getAllProducts();
    return products.find(p => p.id === id) || null;
  },

  // Add new product
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>): Product => {
    const products = productsService.getAllProducts();
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return newProduct;
  },

  // Update product
  updateProduct: (id: string, updates: Partial<Product>): Product | null => {
    const products = productsService.getAllProducts();
    const index = products.findIndex(p => p.id === id);
    
    if (index === -1) return null;
    
    products[index] = { ...products[index], ...updates };
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return products[index];
  },

  // Delete product
  deleteProduct: (id: string): boolean => {
    const products = productsService.getAllProducts();
    const filteredProducts = products.filter(p => p.id !== id);
    
    if (filteredProducts.length === products.length) return false;
    
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(filteredProducts));
    return true;
  }
};