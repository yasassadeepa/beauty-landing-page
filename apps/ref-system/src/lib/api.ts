const API_BASE = import.meta.env.VITE_REF_API_URL || "http://localhost:8080";

const TOKEN_KEY = "ref_access_token";
const REFRESH_KEY = "ref_refresh_token";

export const getAccessToken = () => localStorage.getItem(TOKEN_KEY) || "";
export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem(TOKEN_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
};
export const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
};

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => apiFetch("/api/v1/auth/me"),
};

export const distributorApi = {
  dashboard: () => apiFetch("/api/v1/distributor/dashboard"),
  tree: () => apiFetch("/api/v1/distributor/tree"),
  commissions: () => apiFetch("/api/v1/distributor/commissions"),
  orders: () => apiFetch("/api/v1/distributor/orders"),
  payouts: () => apiFetch("/api/v1/distributor/payouts"),
  leaderboard: (period = "all") => apiFetch(`/api/v1/distributor/leaderboard?period=${period}`),
  requestPayout: (payload: {
    amount: string;
    bankName: string;
    bankAccountNumber: string;
    bankAccountHolder: string;
  }) =>
    apiFetch("/api/v1/distributor/payouts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const siteApi = {
  dashboard: (tenantId?: string) =>
    apiFetch(`/api/v1/site/dashboard${tenantId ? `?tenantId=${tenantId}` : ""}`),
  updateSettings: (payload: { deliveryCharge: string }) =>
    apiFetch("/api/v1/site/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  products: () => apiFetch("/api/v1/site/products"),
  upsertProduct: (product: any) =>
    apiFetch("/api/v1/site/products", {
      method: product.id ? "PUT" : "POST",
      body: JSON.stringify(product),
    }),
  commissionPlans: () => apiFetch("/api/v1/site/commission-plans"),
  createCommissionPlan: (plan: any) =>
    apiFetch("/api/v1/site/commission-plans", {
      method: "POST",
      body: JSON.stringify(plan),
    }),
  distributors: () => apiFetch("/api/v1/site/distributors"),
  orders: () => apiFetch("/api/v1/site/orders"),
  updateOrderStatus: (id: string, status: string) =>
    apiFetch(`/api/v1/site/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  payouts: () => apiFetch("/api/v1/site/payouts"),
  referralTree: (tenantId?: string) =>
    apiFetch(`/api/v1/site/referral-tree${tenantId ? `?tenantId=${tenantId}` : ""}`),
  leaderboard: (period = "all", tenantId?: string) =>
    apiFetch(`/api/v1/site/leaderboard?period=${period}${tenantId ? `&tenantId=${tenantId}` : ""}`),
  processPayout: (id: string, payload: { status: string; bankReference?: string; notes?: string }) =>
    apiFetch(`/api/v1/site/payouts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  tenants: () => apiFetch("/api/v1/admin/tenants"),
  createTenant: (payload: {
    siteId: string;
    name: string;
    domain: string;
    webhookUrl?: string;
    platformProfitSharePct: string;
  }) =>
    apiFetch("/api/v1/admin/tenants", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProfitShare: (id: string, platformProfitSharePct: string) =>
    apiFetch(`/api/v1/admin/tenants/${id}/profit-share`, {
      method: "PATCH",
      body: JSON.stringify({ platformProfitSharePct }),
    }),
  updateTenant: (id: string, payload: { domain?: string; name?: string; status?: string }) =>
    apiFetch(`/api/v1/admin/tenants/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  rotateKeys: (id: string) =>
    apiFetch(`/api/v1/admin/tenants/${id}/rotate-keys`, { method: "POST" }),
  analytics: () => apiFetch("/api/v1/admin/analytics"),
  revenueLedger: () => apiFetch("/api/v1/admin/revenue-ledger"),
  auditLogs: () => apiFetch("/api/v1/admin/audit-logs"),
  referralTree: (tenantId?: string) =>
    apiFetch(`/api/v1/admin/referral-tree${tenantId ? `?tenantId=${tenantId}` : ""}`),
  leaderboard: (period = "all", tenantId?: string) =>
    apiFetch(`/api/v1/admin/leaderboard?period=${period}${tenantId ? `&tenantId=${tenantId}` : ""}`),
};

