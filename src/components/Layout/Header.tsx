import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Settings } from 'lucide-react';
import { authService } from '../../services/auth';
import { cartService } from '../../services/cart';

interface HeaderProps {
  cartItemsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({ cartItemsCount = 0 }) => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const isAdmin = authService.isAdmin();

  const handleLogout = () => {
    authService.logout();
    cartService.clearCart();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Link to={isAdmin ? '/admin' : '/shop'} className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors">
              ShopHub
            </Link>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {isAdmin ? (
              <>
                <Link to="/admin" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/shop" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
                  Shop
                </Link>
                <Link to="/cart" className="relative text-gray-700 hover:text-blue-600 transition-colors">
                  <ShoppingCart className="w-5 h-5" />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartItemsCount}
                    </span>
                  )}
                </Link>
              </>
            )}
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">{user.username}</span>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {user.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden bg-gray-50 border-t border-gray-200">
        <div className="px-4 py-2 flex justify-around">
          {isAdmin ? (
            <Link to="/admin" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
              <Settings className="w-5 h-5" />
              <span className="text-xs mt-1">Dashboard</span>
            </Link>
          ) : (
            <>
              <Link to="/shop" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
                <Settings className="w-5 h-5" />
                <span className="text-xs mt-1">Shop</span>
              </Link>
              <Link to="/cart" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600 relative">
                <ShoppingCart className="w-5 h-5" />
                <span className="text-xs mt-1">Cart</span>
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};