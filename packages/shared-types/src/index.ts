export type UserRole = "SUPER_ADMIN" | "SITE_OWNER" | "DISTRIBUTOR" | "CUSTOMER";

export type OrderStatus =
  | "ORDER_PLACED"
  | "CONFIRMED"
  | "SHIPPED"
  | "ORDER_DELIVERED_PAID"
  | "ORDER_CANCELLED"
  | "RETURNED";

export interface Tenant {
  id: string;
  siteId: string;
  name: string;
  domain: string;
  publicApiKey: string;
  secretWebhookKey?: string;
  webhookUrl: string;
  platformProfitSharePct: string;
  status: string;
  createdAt: string;
}

export interface ProductSKU {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  fullName: string;
  category: string;
  volume: string;
  costPrice: string;
  wholesaleJsPrice: string;
  commissionableMarketPrice: string;
  storefrontRetailPrice: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface LayerConfig {
  layer: number;
  pct: string;
  label: string;
}

export interface CommissionPlan {
  id: string;
  tenantId: string;
  name: string;
  version: number;
  calculationBase: "MARKET_PRICE" | "PROFIT_MARGIN" | "NET_REVENUE";
  missingUplineRule: "RETAINED_BY_BRAND_ADMIN" | "DYNAMIC_COMPRESSION";
  maxLayers: number;
  layerPercentages: LayerConfig[];
  isActive: boolean;
}

export interface Distributor {
  id: string;
  tenantId: string;
  distributorCode: string;
  parentDistributorId?: string;
  referredByCode: string;
  fullName: string;
  address: string;
  nic: string;
  contactNumber: string;
  email: string;
  kycStatus: string;
  status: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountHolder?: string;
  joinedAt: string;
}

export interface OrderRecord {
  id: string;
  tenantId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  paymentMethod: string;
  status: OrderStatus;
  referredByCode: string;
  platformProfitSharePctSnapshot: string;
  totalMarketRevenue: string;
  totalUnitCost: string;
  totalDistributorCommissions: string;
  retainedUnallocatedAmount: string;
  brandGrossProfit: string;
  superAdminShare: string;
  brandNetProfit: string;
  placedAt: string;
}

export const formatLKR = (value: number | string | undefined | null): string => {
  const num = Number(value || 0);
  return `Rs. ${num.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

