// Types générés à la main reflétant le schéma Supabase
export type UserRole = 'buyer' | 'seller' | 'admin';
export type SellerStatus = 'pending' | 'approved' | 'rejected';
export type PartCondition = 'bon' | 'correct' | 'pour_pieces';
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type BodyType = 'berline' | 'break' | 'suv' | 'coupé' | 'cabriolet' | 'monospace' | 'utilitaire' | 'citadine';
export type ItemShipStatus = 'pending' | 'preparing' | 'shipped' | 'delivered' | 'returned';

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          role: UserRole;
          nom: string | null;
          prenom: string | null;
          telephone: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['users']['Row']> & { id: string; email: string };
        Update: Partial<Database['public']['Tables']['users']['Row']>;
      };
      sellers: {
        Row: {
          id: string;
          user_id: string;
          nom_entreprise: string;
          siret: string | null;
          adresse: string | null;
          ville: string | null;
          code_postal: string | null;
          pays: string;
          telephone_pro: string | null;
          logo_url: string | null;
          stripe_account_id: string | null;
          stripe_account_status: string;
          statut: SellerStatus;
          note_moyenne: number;
          nb_avis: number;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['sellers']['Row']> & { user_id: string; nom_entreprise: string };
        Update: Partial<Database['public']['Tables']['sellers']['Row']>;
      };
      brands: {
        Row: {
          id: string;
          nom: string;
          slug: string;
          logo_url: string | null;
          pays: string | null;
          populaire: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['brands']['Row']> & { nom: string; slug: string };
        Update: Partial<Database['public']['Tables']['brands']['Row']>;
      };
      vehicles: {
        Row: {
          id: string;
          brand_id: string;
          modele: string;
          motorisation: string | null;
          annee_debut: number | null;
          annee_fin: number | null;
          type_carrosserie: BodyType | null;
          slug: string;
          energie: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['vehicles']['Row']> & { brand_id: string; modele: string; slug: string };
        Update: Partial<Database['public']['Tables']['vehicles']['Row']>;
      };
      categories: {
        Row: {
          id: string;
          nom: string;
          slug: string;
          parent_id: string | null;
          icon: string | null;
          ordre: number;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['categories']['Row']> & { nom: string; slug: string };
        Update: Partial<Database['public']['Tables']['categories']['Row']>;
      };
      parts: {
        Row: {
          id: string;
          seller_id: string;
          vehicle_ids: string[];
          category_id: string | null;
          titre: string;
          description: string | null;
          etat: PartCondition;
          reference_oem: string | null;
          prix: number;
          prix_compare: number | null;
          stock: number;
          photos: string[];
          localisation: string | null;
          ville: string | null;
          garantie_mois: number;
          vues: number;
          slug: string;
          statut: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['parts']['Row']> & { seller_id: string; titre: string; slug: string };
        Update: Partial<Database['public']['Tables']['parts']['Row']>;
      };
      orders: {
        Row: {
          id: string;
          buyer_id: string;
          statut: OrderStatus;
          total: number;
          frais_livraison: number;
          stripe_payment_intent_id: string | null;
          adresse_livraison: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['orders']['Row']> & { buyer_id: string };
        Update: Partial<Database['public']['Tables']['orders']['Row']>;
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          part_id: string;
          seller_id: string;
          quantite: number;
          prix_unitaire: number;
          statut_livraison: ItemShipStatus;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['order_items']['Row']> & { order_id: string; part_id: string; seller_id: string };
        Update: Partial<Database['public']['Tables']['order_items']['Row']>;
      };
      messages: {
        Row: {
          id: string;
          from_user_id: string;
          to_user_id: string;
          part_id: string | null;
          contenu: string;
          lu: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['messages']['Row']> & { from_user_id: string; to_user_id: string; contenu: string };
        Update: Partial<Database['public']['Tables']['messages']['Row']>;
      };
      wishlists: {
        Row: { user_id: string; part_id: string; created_at: string };
        Insert: Partial<Database['public']['Tables']['wishlists']['Row']> & { user_id: string; part_id: string };
        Update: Partial<Database['public']['Tables']['wishlists']['Row']>;
      };
      cart_items: {
        Row: { id: string; user_id: string; part_id: string; quantite: number; created_at: string };
        Insert: Partial<Database['public']['Tables']['cart_items']['Row']> & { user_id: string; part_id: string };
        Update: Partial<Database['public']['Tables']['cart_items']['Row']>;
      };
      returns: {
        Row: { id: string; order_id: string; buyer_id: string; reason: string; statut: string; created_at: string };
        Insert: Partial<Database['public']['Tables']['returns']['Row']> & { order_id: string; buyer_id: string; reason: string };
        Update: Partial<Database['public']['Tables']['returns']['Row']>;
      };
    };
  };
}

// Helper types
export type Part = Database['public']['Tables']['parts']['Row'];
export type Seller = Database['public']['Tables']['sellers']['Row'];
export type Brand = Database['public']['Tables']['brands']['Row'];
export type Vehicle = Database['public']['Tables']['vehicles']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type OrderItem = Database['public']['Tables']['order_items']['Row'];
export type UserProfile = Database['public']['Tables']['users']['Row'];
