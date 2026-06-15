export type ApiResponse<T = any> = {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
};

export interface Campaign {
  id: number;
  title: string;
  description: string;
  category: 'wakaf' | 'zakat' | 'sedekah';
  targetAmount: number;
  currentAmount: number;
  coverImage: string | null;
  status: 'active' | 'completed';
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Donation {
  id: number;
  campaignId: number;
  donorName: string;
  donorEmail: string | null;
  amount: number;
  status: 'pending' | 'success' | 'failed';
  paymentMethod: string | null;
  createdAt: Date | string;
}

