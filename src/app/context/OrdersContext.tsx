import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import { useAuth } from './AuthContext';

export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: number;
  book_id: number;
  quantity: number;
  unit_price: number;
  title: string;
}

export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  status: OrderStatus;
  shipping_address: string;
  created_at: string;
  items?: OrderItem[];
}

interface OrdersContextType {
  orders: Order[];
  placeOrder: (shippingAddress: string) => Promise<Order>;
  fetchOrders: () => Promise<void>;
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const { isAuthenticated } = useAuth();

  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get<{ success: boolean; data: Order[] }>('/orders/my-orders');
      setOrders(res.data);
    } catch {
      setOrders([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) fetchOrders();
    else setOrders([]);
  }, [isAuthenticated, fetchOrders]);

  const placeOrder = async (shippingAddress: string): Promise<Order> => {
    const res = await api.post<{ success: boolean; data: Order }>('/orders', {
      shipping_address: shippingAddress,
    });
    await fetchOrders();
    return res.data;
  };

  return (
    <OrdersContext.Provider value={{ orders, placeOrder, fetchOrders }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (!context) throw new Error('useOrders must be used within OrdersProvider');
  return context;
}
