// Mock Supabase client - Spring Boot is the primary backend
// This is kept for compatibility with existing code that expects supabaseClient

const createMockQueryBuilder = () => {
  const builder: any = {
    select: () => builder,
    insert: async () => ({ data: null, error: null }),
    update: async () => ({ data: null, error: null }),
    delete: async () => ({ data: null, error: null }),
    eq: () => builder,
    or: () => builder,
    in: () => builder,
    contains: () => builder,
    ilike: () => builder,
    gte: () => builder,
    lte: () => builder,
    gt: () => builder,
    order: () => builder,
    limit: () => builder,
    range: () => builder,
    maybeSingle: async () => ({ data: null, error: null }),
    then: async (resolve: any) => resolve({ data: [], error: null, count: 0 }),
  };
  return builder;
};

const mockSupabaseClient = {
  from: () => createMockQueryBuilder(),
  auth: {
    signInWithPassword: async () => ({ error: null }),
    signUp: async () => ({ error: null }),
    signOut: async () => ({ error: null }),
    getSession: async () => ({ data: { session: null } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
};

export const supabaseClient = mockSupabaseClient as any;
