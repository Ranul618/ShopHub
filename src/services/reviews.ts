import { Review } from '../types';
import { authService } from './auth';

const REVIEWS_KEY = 'ecommerce_reviews';

// Initialize default reviews
const initializeReviews = () => {
  const existingReviews = localStorage.getItem(REVIEWS_KEY);
  if (!existingReviews) {
    const defaultReviews: Review[] = [
      {
        id: '1',
        productId: '1',
        userId: '2',
        username: 'user',
        rating: 5,
        comment: 'Amazing sound quality! The noise cancellation works perfectly and the battery life is excellent.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString() // 2 days ago
      },
      {
        id: '2',
        productId: '1',
        userId: '1',
        username: 'admin',
        rating: 4,
        comment: 'Great headphones overall. Very comfortable for long listening sessions.',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString() // 5 days ago
      },
      {
        id: '3',
        productId: '2',
        userId: '2',
        username: 'user',
        rating: 5,
        comment: 'Perfect fitness companion! Tracks everything I need and the battery lasts for days.',
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString() // 1 day ago
      },
      {
        id: '4',
        productId: '3',
        userId: '1',
        username: 'admin',
        rating: 4,
        comment: 'Solid build quality and great for improving posture while working.',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString() // 3 days ago
      },
      {
        id: '5',
        productId: '4',
        userId: '2',
        username: 'user',
        rating: 3,
        comment: 'Works well but charging speed could be faster. Good value for the price.',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString() // 4 days ago
      }
    ];
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(defaultReviews));
  }
};

export const reviewsService = {
  // Initialize reviews on first load
  init: () => {
    initializeReviews();
  },

  // Get all reviews
  getAllReviews: (): Review[] => {
    return JSON.parse(localStorage.getItem(REVIEWS_KEY) || '[]');
  },

  // Get reviews for a specific product
  getProductReviews: (productId: string): Review[] => {
    const reviews = reviewsService.getAllReviews();
    return reviews.filter(review => review.productId === productId);
  },

  // Add new review
  addReview: (productId: string, rating: number, comment: string): Review => {
    const user = authService.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const reviews = reviewsService.getAllReviews();
    
    // Check if user already reviewed this product
    const existingReview = reviews.find(r => r.productId === productId && r.userId === user.id);
    if (existingReview) {
      throw new Error('You have already reviewed this product');
    }

    const newReview: Review = {
      id: Date.now().toString(),
      productId,
      userId: user.id,
      username: user.username,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };

    reviews.push(newReview);
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    return newReview;
  },

  // Delete review (admin only)
  deleteReview: (reviewId: string): boolean => {
    const user = authService.getCurrentUser();
    if (!user || user.role !== 'admin') {
      throw new Error('Unauthorized');
    }

    const reviews = reviewsService.getAllReviews();
    const filteredReviews = reviews.filter(r => r.id !== reviewId);
    
    if (filteredReviews.length === reviews.length) return false;
    
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(filteredReviews));
    return true;
  },

  // Get review statistics for a product
  getProductReviewStats: (productId: string) => {
    const reviews = reviewsService.getProductReviews(productId);
    
    if (reviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    const ratingDistribution = reviews.reduce((dist, review) => {
      dist[review.rating as keyof typeof dist]++;
      return dist;
    }, { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });

    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews: reviews.length,
      ratingDistribution
    };
  },

  // Check if current user has reviewed a product
  hasUserReviewed: (productId: string): boolean => {
    const user = authService.getCurrentUser();
    if (!user) return false;

    const reviews = reviewsService.getProductReviews(productId);
    return reviews.some(review => review.userId === user.id);
  }
};