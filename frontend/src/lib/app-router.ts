/* eslint-disable @typescript-eslint/no-explicit-any */
/* prettier-ignore-file */
// Type stub for backend AppRouter — replace with actual import when packages are unified.
// In production, generate this from the backend via trpc-panel or codegen.

export interface AppRouter {
  auth: {
    login: {
      mutate: (input: { email: string; password: string }) => Promise<{
        user: {
          id: string;
          email: string;
          name: string | null;
          role: string;
          avatar_url: string | null;
        };
        token: string;
      }>;
    };
    googleAuth: {
      mutate: (input: { credential: string }) => Promise<{
        user: {
          id: string;
          email: string;
          name: string | null;
          role: string;
          avatar_url: string | null;
        };
        token: string;
      }>;
    };
    register: {
      mutate: (input: {
        email: string;
        password: string;
        name?: string;
        invite_code: string;
      }) => Promise<{
        user: {
          id: string;
          email: string;
          name: string | null;
          role: string;
          avatar_url: string | null;
        };
        token: string;
      }>;
    };
    requestPasswordReset: { mutate: (input: { email: string }) => Promise<{ success: boolean }> };
    resetPassword: {
      mutate: (input: { token: string; new_password: string }) => Promise<{ success: boolean }>;
    };
    me: {
      query: () => Promise<{
        id: string;
        email: string;
        name: string | null;
        role: string;
        avatar_url: string | null;
      }>;
    };
    updateProfile: { mutate: (input: { name?: string; avatar_url?: string }) => Promise<any> };
    generateInviteCodes: {
      mutate: (input: {
        type: "single" | "multi" | "batch";
        usage_limit: number;
        expires_at?: string;
        count?: number;
      }) => Promise<any[]>;
    };
    listInviteCodes: { query: (input: { limit?: number; offset?: number }) => Promise<any[]> };
    revokeInviteCode: { mutate: (input: { id: string }) => Promise<{ success: boolean }> };
  };
  events: {
    list: {
      query: (input: {
        category?: string;
        from?: string;
        to?: string;
        search?: string;
        limit?: number;
        offset?: number;
      }) => Promise<{ events: any[]; total: number }>;
    };
    getBySlug: { query: (input: { slug: string }) => Promise<any> };
    listAll: {
      query: (input: { status?: string; limit?: number; offset?: number }) => Promise<any[]>;
    };
    getById: { query: (input: { id: string }) => Promise<any> };
    create: { mutate: (input: any) => Promise<any> };
    update: { mutate: (input: { id: string; data: any }) => Promise<any> };
    delete: { mutate: (input: { id: string }) => Promise<{ success: boolean }> };
  };
  tickets: {
    createCheckoutSession: {
      mutate: (input: {
        eventId: string;
        quantity: number;
        ticketTypeId?: string;
      }) => Promise<{ sessionUrl: string }>;
    };
    listMyTickets: {
      query: (input: { status?: string; limit?: number; offset?: number }) => Promise<any[]>;
    };
    getTicket: { query: (input: { ticketId: string }) => Promise<any> };
    requestRefund: { mutate: (input: { ticketId: string }) => Promise<{ success: boolean }> };
  };
  dashboard: {
    getStats: {
      query: () => Promise<{
        totalEvents: number;
        activeEvents: number;
        ticketsSold: number;
        totalMembers: number;
        revenue: number;
      }>;
    };
    getRevenueTimeline: {
      query: (input: {
        weeks?: number;
      }) => Promise<{ week: string; revenue: number; tickets: number }[]>;
    };
    getSalesByCategory: {
      query: () => Promise<{ category: string; percentage: number; count: number }[]>;
    };
    listUsers: {
      query: (input: { search?: string; limit?: number; offset?: number }) => Promise<any[]>;
    };
    getUserDetail: { query: (input: { userId: string }) => Promise<any> };
    banUser: { mutate: (input: { userId: string }) => Promise<any> };
    listSales: {
      query: (input: { limit?: number; offset?: number; eventId?: string }) => Promise<any[]>;
    };
  };
  blog: {
    listPublished: { query: (input?: { limit?: number; offset?: number }) => Promise<any[]> };
    getBySlug: { query: (input: { slug: string }) => Promise<any> };
    listAll: { query: () => Promise<any[]> };
    create: { mutate: (input: any) => Promise<any> };
    update: { mutate: (input: { id: string; data: any }) => Promise<any> };
    delete: { mutate: (input: { id: string }) => Promise<{ success: boolean }> };
  };
  chat: {
    getCommunityMessages: { query: (input: { limit?: number; before?: string }) => Promise<any[]> };
    sendCommunityMessage: { mutate: (input: { text: string }) => Promise<any> };
    getConversations: { query: () => Promise<any[]> };
    getPrivateMessages: {
      query: (input: { otherUserId: string; limit?: number; before?: string }) => Promise<any[]>;
    };
    sendPrivateMessage: { mutate: (input: { receiverId: string; text: string }) => Promise<any> };
  };
  ratings: {
    getEventRatings: {
      query: (input: {
        eventId: string;
      }) => Promise<{ ratings: any[]; average: number; count: number } | any>;
    };
    submitRating: {
      mutate: (input: { eventId: string; rating: number; comment?: string }) => Promise<any>;
    };
    deleteRating: { mutate: (input: { ratingId: string }) => Promise<{ success: boolean }> };
  };
  proposals: {
    submitProposal: {
      mutate: (input: {
        title: string;
        description: string;
        proposedDate?: string;
        expectedAttendees?: number;
        notes?: string;
      }) => Promise<any>;
    };
    listMyProposals: { query: () => Promise<any[]> };
    listAllProposals: { query: () => Promise<any[]> };
    reviewProposal: {
      mutate: (input: { proposalId: string; status: "approved" | "rejected" }) => Promise<any>;
    };
  };
  checkins: {
    getUserCheckIns: { query: (input?: { userId?: string }) => Promise<any[]> };
    getEventCheckIns: { query: (input: { eventId: string }) => Promise<any[]> };
    checkInByQR: { mutate: (input: { ticketId: string }) => Promise<any> };
    checkInByPin: {
      mutate: (input: { userId: string; eventId: string; pin: string }) => Promise<any>;
    };
  };
  loyalty: {
    listMyBonuses: { query: () => Promise<any[]> };
    getUserVisitCount: { query: (input?: Record<string, never>) => Promise<{ count: number }> };
    listUsersWithVisits: { query: (input?: { limit?: number; offset?: number }) => Promise<any[]> };
    getBonusHistory: { query: (input: { userId: string }) => Promise<any[]> };
    assignBonus: {
      mutate: (input: {
        userId: string;
        type: string;
        description?: string;
        value: string;
        expires_at?: string;
      }) => Promise<any>;
    };
    listAllBonuses: { query: (input?: { userId?: string }) => Promise<any[]> };
  };
  menu: {
    getMenu: { query: () => Promise<any[]> };
    createItem: { mutate: (input: any) => Promise<any> };
    updateItem: { mutate: (input: { id: string; data: any }) => Promise<any> };
    deleteItem: { mutate: (input: { id: string }) => Promise<{ success: boolean }> };
  };
  clubs: {
    getClub: { query: () => Promise<any> };
    updateBranding: { mutate: (input: any) => Promise<any> };
    updateClub: { mutate: (input: any) => Promise<any> };
  };
}
