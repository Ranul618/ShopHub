import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Star, Filter } from 'lucide-react';
import { Product, Review } from '../../types';
import { productsService } from '../../services/products';
import { reviewsService } from '../../services/reviews';
import { cartService } from '../../services/cart';
import { authService } from '../../services/auth';
import { Layout } from '../Layout/Layout';
import { StarRating } from './StarRating';
import { ReviewForm } from './ReviewForm';
import { ReviewItem } from './ReviewItem';

export const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [cartItemsCount, setCartItemsCount] = useState(0);

  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';
  const hasReviewed = id ? reviewsService.hasUserReviewed(id) : false;

  useEffect(() => {
    if (id) {
      loadProduct();
      loadReviews();
      updateCartCount();
    }
  }, [id]);

  const loadProduct = () => {
    if (!id) return;
    
    const foundProduct = productsService.getProductById(id);
    setProduct(foundProduct);
    setLoading(false);
  };

  const loadReviews = () => {
    if (!id) return;
    
    const productReviews = reviewsService.getProductReviews(id);
    const stats = reviewsService.getProductReviewStats(id);
    
    setReviews(productReviews);
    setReviewStats(stats);
  };

  const updateCartCount = () => {
    const cart = cartService.getCurrentCart();
    const count = cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;
    setCartItemsCount(count);
  };

  const handleAddToCart = () => {
    if (product && product.stock > 0) {
      cartService.addToCart(product, 1);
      updateCartCount();
      
      // Update product stock locally
      setProduct(prev => prev ? { ...prev, stock: prev.stock - 1 } : null);
    }
  };

  const handleSubmitReview = async (rating: number, comment: string) => {
    if (!id) return;
    
    setSubmitLoading(true);
    try {
      await reviewsService.addReview(id, rating, comment);
      loadReviews();
      setShowReviewForm(false);
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteReview = (reviewId: string) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        reviewsService.deleteReview(reviewId);
        loadReviews();
      } catch (error) {
        alert((error as Error).message);
      }
    }
  };

  const filteredReviews = reviewFilter === 'all' 
    ? reviews 
    : reviews.filter(review => review.rating === reviewFilter);

  if (loading) {
    return (
      <Layout cartItemsCount={cartItemsCount}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading product...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout cartItemsCount={cartItemsCount}>
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/shop')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Shop
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout cartItemsCount={cartItemsCount}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/shop')}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </button>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Product Image */}
          <div className="aspect-square">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover rounded-2xl shadow-lg"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = 'https://images.pexels.com/photos/163036/mario-luigi-yoschi-figures-163036.jpeg?auto=compress&cs=tinysrgb&w=500';
              }}
            />
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-2">
                  <StarRating rating={reviewStats.averageRating} />
                  <span className="text-sm text-gray-600">
                    {reviewStats.averageRating.toFixed(1)} ({reviewStats.totalReviews} reviews)
                  </span>
                </div>
              </div>
              <p className="text-4xl font-bold text-blue-600 mb-4">${product.price}</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </div>

            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                product.stock > 10 
                  ? 'bg-green-100 text-green-800' 
                  : product.stock > 0 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-red-100 text-red-800'
              }`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`w-full py-4 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-3 ${
                product.stock === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 shadow-lg hover:shadow-xl'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              <span>{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="border-t border-gray-200 pt-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
            {currentUser && !hasReviewed && !isAdmin && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Write a Review
              </button>
            )}
          </div>

          {/* Review Stats */}
          {reviewStats.totalReviews > 0 && (
            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="text-center">
                  <div className="text-4xl font-bold text-gray-900 mb-2">
                    {reviewStats.averageRating.toFixed(1)}
                  </div>
                  <StarRating rating={reviewStats.averageRating} size="lg" />
                  <p className="text-gray-600 mt-2">
                    Based on {reviewStats.totalReviews} reviews
                  </p>
                </div>
                
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <div key={rating} className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-gray-700 w-8">
                        {rating} <Star className="w-3 h-3 inline fill-current text-yellow-400" />
                      </span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full"
                          style={{
                            width: `${reviewStats.totalReviews > 0 
                              ? (reviewStats.ratingDistribution[rating as keyof typeof reviewStats.ratingDistribution] / reviewStats.totalReviews) * 100 
                              : 0}%`
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-8">
                        {reviewStats.ratingDistribution[rating as keyof typeof reviewStats.ratingDistribution]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Review Form */}
          {showReviewForm && (
            <div className="mb-8">
              <ReviewForm
                onSubmit={handleSubmitReview}
                onCancel={() => setShowReviewForm(false)}
                loading={submitLoading}
              />
            </div>
          )}

          {/* Review Filters */}
          {reviews.length > 0 && (
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Filter by rating:</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setReviewFilter('all')}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    reviewFilter === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setReviewFilter(rating)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors flex items-center space-x-1 ${
                      reviewFilter === rating
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span>{rating}</span>
                    <Star className="w-3 h-3 fill-current" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reviews List */}
          {filteredReviews.length === 0 ? (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {reviewFilter === 'all' ? 'No reviews yet' : `No ${reviewFilter}-star reviews`}
              </h3>
              <p className="text-gray-500">
                {reviewFilter === 'all' 
                  ? 'Be the first to review this product!' 
                  : 'Try selecting a different rating filter.'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => (
                <ReviewItem
                  key={review.id}
                  review={review}
                  onDelete={isAdmin ? handleDeleteReview : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};