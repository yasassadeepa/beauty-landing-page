export interface RefSDKConfig {
  apiBaseUrl: string;
  siteApiKey: string;
  storageKey?: string;
  sessionKey?: string;
}

export interface RegisterDistributorPayload {
  fullName: string;
  address: string;
  nic: string;
  contactNumber: string;
  email: string;
  password?: string;
  referredByCode?: string;
  termsAccepted: boolean;
}

export interface CustomerUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  address?: string;
  role: string;
  createdAt?: string;
}

export interface RegisterCustomerPayload {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  password: string;
  referredByCode?: string;
}

export interface BecomeDistributorPayload {
  fullName: string;
  address: string;
  nic: string;
  contactNumber: string;
  termsAccepted: boolean;
}

export interface CustomerDistributorProfile {
  id: string;
  distributorCode: string;
  referredByCode: string;
  kycStatus: string;
}

export interface PlaceOrderPayload {
  idempotencyKey?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  paymentMethod?: "COD" | "ONLINE";
  referredByCode?: string;
  items: Array<{ sku: string; quantity: number }>;
}

export class RefClient {
  private apiBaseUrl: string;
  private siteApiKey: string;
  private storageKey: string;
  private sessionKey: string;
  private customerTokenKey = "kiyoniCustomerToken";

  constructor(config: RefSDKConfig) {
    this.apiBaseUrl = config.apiBaseUrl.replace(/\/+$/, "");
    this.siteApiKey = config.siteApiKey;
    this.storageKey = config.storageKey || "kiyoniReferredBy";
    this.sessionKey = config.sessionKey || "kiyoniReferralVisitLogged";
  }

  getStoredReferralCode(): string {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem(this.storageKey) || "";
    } catch {
      return "";
    }
  }

  buildReferralLink(distributorCode: string): string {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/?ref=${encodeURIComponent(distributorCode)}`;
  }

  async captureReferralFromUrl(): Promise<string> {
    if (typeof window === "undefined") return "";
    const searchParams = new URLSearchParams(window.location.search);
    let refCode = (searchParams.get("ref") || "").trim();

    if (!refCode && window.location.hash.includes("?")) {
      const hashQuery = window.location.hash.split("?")[1];
      refCode = (new URLSearchParams(hashQuery).get("ref") || "").trim();
    }

    if (!refCode) {
      return this.getStoredReferralCode();
    }

    try {
      window.localStorage.setItem(this.storageKey, refCode);
    } catch {
      // Ignore storage errors
    }

    try {
      const alreadyLogged = window.sessionStorage.getItem(this.sessionKey);
      if (alreadyLogged !== refCode) {
        window.sessionStorage.setItem(this.sessionKey, refCode);
        await this.trackVisit({
          referredByCode: refCode,
          landingUrl: window.location.href,
          userAgent: navigator.userAgent,
          sessionId: this.getOrCreateSessionId(),
        });
      }
    } catch {
      // Ignore network/sessionStorage errors
    }

    return refCode;
  }

  private getOrCreateSessionId(): string {
    try {
      const key = "kiyoniRefSessionId";
      let sid = window.sessionStorage.getItem(key);
      if (!sid) {
        sid = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        window.sessionStorage.setItem(key, sid);
      }
      return sid;
    } catch {
      return "";
    }
  }

  getCustomerToken(): string {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem(this.customerTokenKey) || "";
    } catch {
      return "";
    }
  }

  setCustomerToken(token: string) {
    if (typeof window === "undefined") return;
    try {
      if (token) window.localStorage.setItem(this.customerTokenKey, token);
      else window.localStorage.removeItem(this.customerTokenKey);
    } catch {
      // Ignore storage errors
    }
  }

  logoutCustomer() {
    this.setCustomerToken("");
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getCustomerToken();
    const res = await fetch(`${this.apiBaseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "X-Site-API-Key": this.siteApiKey,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed with status ${res.status}`);
    }
    return data as T;
  }

  trackVisit(payload: {
    referredByCode: string;
    landingUrl: string;
    userAgent: string;
    sessionId?: string;
  }) {
    return this.request("/api/v1/public/referrals/visits", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  registerDistributor(payload: RegisterDistributorPayload) {
    return this.request<{
      distributorId: string;
      distributorCode: string;
      referredByCode: string;
      email: string;
      generatedPassword?: string;
      portalUrl: string;
    }>("/api/v1/public/distributors/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  placeOrder(payload: PlaceOrderPayload) {
    return this.request("/api/v1/public/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  getStoreSettings() {
    return this.request<{ deliveryCharge: string | number }>("/api/v1/public/settings", {
      method: "GET",
    });
  }

  listProducts() {
    return this.request<{ products: unknown[] }>("/api/v1/public/products", {
      method: "GET",
    });
  }

  async registerCustomer(payload: RegisterCustomerPayload) {
    const res = await this.request<{ accessToken: string; refreshToken: string; user: CustomerUser }>(
      "/api/v1/public/customers/register",
      { method: "POST", body: JSON.stringify(payload) }
    );
    if (res.accessToken) this.setCustomerToken(res.accessToken);
    return res;
  }

  async loginCustomer(email: string, password: string) {
    const res = await this.request<{ accessToken: string; refreshToken: string; user: CustomerUser }>(
      "/api/v1/public/customers/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    );
    if (res.accessToken) this.setCustomerToken(res.accessToken);
    return res;
  }

  getCustomerProfile() {
    return this.request<{ user: CustomerUser; distributor?: CustomerDistributorProfile }>("/api/v1/customer/profile", {
      method: "GET",
    });
  }

  updateCustomerProfile(payload: { fullName: string; phone: string; address: string }) {
    return this.request<{ user: CustomerUser }>("/api/v1/customer/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  async becomeDistributor(payload: BecomeDistributorPayload) {
    const res = await this.request<{
      accessToken: string;
      refreshToken: string;
      user: CustomerUser;
      distributor: CustomerDistributorProfile;
    }>("/api/v1/customer/become-distributor", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (res.accessToken) this.setCustomerToken(res.accessToken);
    return res;
  }

  getCustomerOrders() {
    return this.request<{ orders: any[] }>("/api/v1/customer/orders", {
      method: "GET",
    });
  }
}

export const createRefClient = (config: RefSDKConfig) => new RefClient(config);

