import React from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: React.ReactNode;
  cartItemsCount?: number;
}

export const Layout: React.FC<LayoutProps> = ({ children, cartItemsCount }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header cartItemsCount={cartItemsCount} />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
};