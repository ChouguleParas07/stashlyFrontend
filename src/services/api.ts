// API Client wrapper for the Stashly backend

const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('access_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const handleResponse = async (response: Response) => {
  if (response.status === 204) {
    return null;
  }
  
  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errData = await response.json();
      errorMsg = errData.detail || errData.message || errorMsg;
    } catch {
      errorMsg = response.statusText || errorMsg;
    }
    throw new Error(errorMsg);
  }
  
  return response.json();
};

export const api = {
  // Authentication
  auth: {
    register: async (payload: any) => {
      const res = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    verifyEmail: async (payload: { email: string; code: string }) => {
      const res = await fetch('/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    login: async (payload: any) => {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    logout: async () => {
      const res = await fetch('/auth/logout', {
        method: 'POST',
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
    
    getMe: async () => {
      const res = await fetch('/auth/me', {
        method: 'GET',
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
  },
  
  // Marketplace Items
  items: {
    list: async (params?: { owner_id?: string; category_id?: string; is_active?: boolean; skip?: number; limit?: number }) => {
      const query = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, val]) => {
          if (val !== undefined && val !== null) {
            query.append(key, String(val));
          }
        });
      }
      const res = await fetch(`/items?${query.toString()}`);
      return handleResponse(res);
    },
    
    get: async (itemId: string) => {
      const res = await fetch(`/items/${itemId}`);
      return handleResponse(res);
    },
    
    create: async (payload: any) => {
      const res = await fetch('/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    update: async (itemId: string, payload: any) => {
      const res = await fetch(`/items/${itemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    delete: async (itemId: string) => {
      const res = await fetch(`/items/${itemId}`, {
        method: 'DELETE',
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
  },
  
  // Bookings
  bookings: {
    create: async (payload: { item_id: string; start_date: string; end_date: string; notes?: string }) => {
      const res = await fetch('/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    listAsRenter: async (skip = 0, limit = 20) => {
      const res = await fetch(`/bookings/me/renter?skip=${skip}&limit=${limit}`, {
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
    
    listAsOwner: async (skip = 0, limit = 20) => {
      const res = await fetch(`/bookings/me/owner?skip=${skip}&limit=${limit}`, {
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
    
    updateStatus: async (bookingId: string, status: string) => {
      const res = await fetch(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status }),
      });
      return handleResponse(res);
    },
  },
  
  // Escrow actions
  escrow: {
    get: async (bookingId: string) => {
      const res = await fetch(`/escrow/bookings/${bookingId}`, {
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
    
    cancel: async (bookingId: string) => {
      const res = await fetch(`/escrow/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
    
    settle: async (bookingId: string, damageFee: number) => {
      const res = await fetch(`/escrow/bookings/${bookingId}/settle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ damage_fee: damageFee }),
      });
      return handleResponse(res);
    },
  },
  
  // Reviews
  reviews: {
    create: async (payload: { booking_id: string; item_id: string; target_user_id: string; rating: number; comment?: string }) => {
      const res = await fetch('/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    listForItem: async (itemId: string, skip = 0, limit = 100) => {
      const res = await fetch(`/reviews/items/${itemId}?skip=${skip}&limit=${limit}`);
      return handleResponse(res);
    },
    
    listForUser: async (userId: string, skip = 0, limit = 100) => {
      const res = await fetch(`/reviews/users/${userId}?skip=${skip}&limit=${limit}`);
      return handleResponse(res);
    },
  },
  
  // Users
  users: {
    get: async (userId: string) => {
      const res = await fetch(`/users/${userId}`);
      return handleResponse(res);
    },
    // Optionally add more user-related endpoints here
  },
  
  // Chat
  chat: {
    send: async (payload: { receiver_id: string; content: string; conversation_id?: string }) => {
      const res = await fetch('/chat/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return handleResponse(res);
    },
    
    getConversations: async (params?: { other_user_id?: string; conversation_id?: string; skip?: number; limit?: number }) => {
      const query = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, val]) => {
          if (val !== undefined && val !== null) {
            query.append(key, String(val));
          }
        });
      }
      const res = await fetch(`/chat/conversations?${query.toString()}`, {
        headers: { ...getAuthHeaders() },
      });
      return handleResponse(res);
    },
    
    getWebSocketUrl: (conversationId: string): string => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const hostname = window.location.hostname;
      const token = localStorage.getItem('access_token') || '';
      return `${protocol}//${hostname}:8000/chat/ws/${conversationId}?token=${token}`;
    },
  },
};
