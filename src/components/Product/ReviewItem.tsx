import React from 'react';
import { Trash2, User } from 'lucide-react';
import { Review } from '../../types';
import { StarRating } from './StarRating';
import { authService } from '../../services/auth';

interface ReviewItemProps {
  review: Review;
  onDelete?: (reviewId: string) => void;
}

export const ReviewItem: React.FC<ReviewItemProps> = ({ review, onDelete }) => {
  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h4 className="font-medium text-gray-900">{review.username}</h4>
              <StarRating rating={review.rating} size="sm" />
            </div>
            <p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        
        {isAdmin && onDelete && (
          <button
            onClick={() => onDelete(review.id)}
            className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition-colors"
            title="Delete review"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      
      <p className="text-gray-700 leading-relaxed">{review.comment}</p>
    </div>
  );
};