import { getStoredAuthToken } from '@/lib/backend-config';

/**
 * Wrapper pour les opérations de base de données via Spring Boot
 * Remplace les appels supabaseClient.from(...).xxx() par des appels Spring Boot
 */

export interface DBOperation<T = any> {
  execute(): Promise<T>;
}

class SpringBootDBAdapter {
  private baseUrl = () => `${window.location.origin}/api/proxy`;
  private token = () => getStoredAuthToken();

  async fetch<T>(
    path: string,
    method: string = 'GET',
    body?: any
  ): Promise<T> {
    const url = `${this.baseUrl()}${path}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token()) {
      headers['Authorization'] = `Bearer ${this.token()}`;
    }

    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Wishlist operations
  async deleteWishlist(userId: string, partId: string): Promise<void> {
    await this.fetch(`/api/wishlists/${userId}/${partId}`, 'DELETE');
  }

  async addWishlist(userId: string, partId: string): Promise<void> {
    await this.fetch(`/api/wishlists`, 'POST', {
      userId,
      partId,
    });
  }

  // Message operations  
  async markMessageRead(messageId: string): Promise<void> {
    await this.fetch(`/api/messages/${messageId}/read`, 'PATCH');
  }

  async sendMessage(payload: any): Promise<any> {
    return this.fetch(`/api/messages`, 'POST', payload);
  }

  // Order operations
  async createOrderItems(items: any[]): Promise<any> {
    return this.fetch(`/api/orders/items`, 'POST', items);
  }

  // Generic get/list
  async list(endpoint: string, filters?: Record<string, any>): Promise<any> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      });
    }
    const url = params.toString() ? `${endpoint}?${params}` : endpoint;
    return this.fetch(url);
  }
}

export const dbAdapter = new SpringBootDBAdapter();
