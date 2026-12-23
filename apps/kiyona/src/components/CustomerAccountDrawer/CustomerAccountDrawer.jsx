import { useEffect, useState } from "react";
import { formatLkr } from "../../data/products";
import {
  getCustomerOrders,
  getCustomerProfile,
  getCustomerToken,
  buildReferralLink,
  becomeDistributor,
  getDistributorPortalLoginUrl,
  getStoredReferralId,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  updateCustomerProfile,
} from "../../utils/referralTracker";

const inputClass =
  "h-[44px] w-full rounded-[10px] border border-[#B88616]/45 bg-white px-[14px] font-['Inter',sans-serif] text-[14px] text-[#161210] outline-none transition placeholder:text-[#B88616] focus:border-[#161210]";

const labelClass =
  "mb-[5px] block font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6C6257]";

const statusBadgeStyle = (status) => {
  switch (status) {
    case "ORDER_DELIVERED_PAID":
      return "bg-amber-50 text-amber-900 border-amber-200";
    case "ORDER_CANCELLED":
    case "RETURNED":
      return "bg-red-100 text-red-700 border-red-200";
    case "SHIPPED":
    case "CONFIRMED":
      return "bg-blue-50 text-blue-800 border-blue-200";
    default:
      return "bg-amber-50 text-amber-800 border-amber-200";
  }
};

const CustomerAccountDrawer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"
  const [activeTab, setActiveTab] = useState("orders"); // "orders" | "profile"
  const [user, setUser] = useState(null);
  const [distributor, setDistributor] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [becomingDistributor, setBecomingDistributor] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
  });
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    address: "",
  });
  const [distributorForm, setDistributorForm] = useState({
    fullName: "",
    address: "",
    nic: "",
    contactNumber: "",
    termsAccepted: false,
  });

  const loadCustomerData = async () => {
    if (!getCustomerToken()) {
      setUser(null);
      setDistributor(null);
      setOrders([]);
      return;
    }
    setLoading(true);
    try {
      const [profRes, ordRes] = await Promise.all([
        getCustomerProfile(),
        getCustomerOrders(),
      ]);
      const u = profRes.user;
      setUser(u);
      setDistributor(profRes.distributor || null);
      setProfileForm({
        fullName: u.fullName || "",
        phone: u.phone || "",
        address: u.address || "",
      });
      setDistributorForm((previous) => ({
        ...previous,
        fullName: u.fullName || "",
        address: u.address || "",
        contactNumber: u.phone || "",
      }));
      setOrders(ordRes.orders || []);
      window.dispatchEvent(
        new CustomEvent("kiyoni-customer-updated", { detail: { user: u } })
      );
    } catch {
      logoutCustomer();
      setUser(null);
      setDistributor(null);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (!getCustomerToken()) return;
      try {
        const [profRes, ordRes] = await Promise.all([
          getCustomerProfile(),
          getCustomerOrders(),
        ]);
        if (!active) return;
        const u = profRes.user;
        setUser(u);
        setDistributor(profRes.distributor || null);
        setProfileForm({
          fullName: u.fullName || "",
          phone: u.phone || "",
          address: u.address || "",
        });
        setDistributorForm((previous) => ({
          ...previous,
          fullName: u.fullName || "",
          address: u.address || "",
          contactNumber: u.phone || "",
        }));
        setOrders(ordRes.orders || []);
        window.dispatchEvent(
          new CustomEvent("kiyoni-customer-updated", { detail: { user: u } })
        );
      } catch {
        if (!active) return;
        logoutCustomer();
        setUser(null);
        setDistributor(null);
        setOrders([]);
      }
    };
    init();

    const handleOpen = (e) => {
      if (e.detail?.tab) setActiveTab(e.detail.tab);
      setIsOpen(true);
      loadCustomerData();
    };
    window.addEventListener("kiyoni-open-account", handleOpen);
    return () => {
      active = false;
      window.removeEventListener("kiyoni-open-account", handleOpen);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginCustomer(loginForm.email, loginForm.password);
      setLoginForm({ email: "", password: "" });
      await loadCustomerData();
    } catch (err) {
      setError(err?.message || "Invalid email or password.");
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerCustomer({
        ...regForm,
        referredByCode: getStoredReferralId() || "",
      });
      setRegForm({ fullName: "", email: "", phone: "", address: "", password: "" });
      await loadCustomerData();
    } catch (err) {
      setError(err?.message || "Unable to create account.");
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await updateCustomerProfile(profileForm);
      setUser(res.user);
      setNotice("Profile details updated.");
      window.dispatchEvent(
        new CustomEvent("kiyoni-customer-updated", {
          detail: { user: res.user, profileUpdated: true },
        })
      );
    } catch (err) {
      setError(err?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleBecomeDistributor = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBecomingDistributor(true);
    try {
      const res = await becomeDistributor({
        ...distributorForm,
        fullName: distributorForm.fullName.trim(),
        address: distributorForm.address.trim(),
        nic: distributorForm.nic.trim(),
        contactNumber: distributorForm.contactNumber.trim(),
      });
      setUser(res.user);
      setDistributor(res.distributor);
      setActiveTab("distributor");
      setNotice("Your distributor account is ready. KYC verification is pending.");
      window.dispatchEvent(
        new CustomEvent("kiyoni-customer-updated", { detail: { user: res.user } })
      );
    } catch (err) {
      setError(err?.message || "Unable to register as a distributor.");
    } finally {
      setBecomingDistributor(false);
    }
  };

  const handleLogout = () => {
    logoutCustomer();
    setUser(null);
    setDistributor(null);
    setOrders([]);
    setNotice("");
    window.dispatchEvent(
      new CustomEvent("kiyoni-customer-updated", { detail: { user: null } })
    );
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-[155] bg-black/35 backdrop-blur-[2px] transition-all duration-300 ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={() => setIsOpen(false)}
      />

      <aside
        className={`fixed right-0 top-0 z-[166] flex h-[100dvh] w-[min(calc(100%_-_24px),440px)] flex-col overflow-hidden border-l border-[#B88616]/35 bg-[#FAF6EE] shadow-[-22px_0_80px_rgba(12,35,17,0.22)] transition-all duration-500 ${
          isOpen
            ? "visible translate-x-0 opacity-100"
            : "invisible translate-x-full opacity-0"
        }`}
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-[16px] border-b border-[#B88616]/25 px-[22px] py-[20px]">
          <div>
            <p className="mb-[5px] mt-0 font-['Inter',sans-serif] text-[11px] font-medium uppercase tracking-[0.22em] text-[#B88616]">
              {user?.role === "DISTRIBUTOR" ? "Distributor Account" : user ? "Customer Account" : "AARYAN Ayurveda Shopper"}
            </p>
            <h2 className="m-0 font-['Cormorant_Garamond',serif] text-[32px] font-light leading-none tracking-[-0.04em] text-[#161210]">
              {user ? user.fullName : authMode === "login" ? "Sign In" : "Create Account"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#B88616]/35 bg-transparent text-[#161210] transition hover:bg-[#F5EFE4]"
            aria-label="Close account drawer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-[22px] py-[20px]">
          {!user ? (
            <div>
              <div className="mb-[18px] grid grid-cols-2 gap-[8px] rounded-[10px] border border-[#B88616]/30 bg-white p-[4px]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setError("");
                  }}
                  className={`h-[36px] cursor-pointer rounded-[8px] border-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.08em] transition ${
                    authMode === "login"
                      ? "bg-[#161210] text-white"
                      : "bg-transparent text-[#6C6257]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setError("");
                  }}
                  className={`h-[36px] cursor-pointer rounded-[8px] border-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.08em] transition ${
                    authMode === "register"
                      ? "bg-[#161210] text-white"
                      : "bg-transparent text-[#6C6257]"
                  }`}
                >
                  Register
                </button>
              </div>

              <p className="mb-[18px] mt-0 font-['Inter',sans-serif] text-[13px] leading-[1.5] text-[#6C6257]">
                {authMode === "login"
                  ? "Sign in to view your order history, delivery status, and saved shipping details."
                  : "Create a free shopper account to track orders. If this email already exists, use the same password from a distributor link to attach it."}
              </p>

              {error && (
                <p className="mb-[14px] rounded-[10px] border border-red-200 bg-red-50 px-[12px] py-[9px] text-[12px] font-medium text-red-700">
                  {error}
                </p>
              )}

              {authMode === "login" ? (
                <form onSubmit={handleLogin} className="space-y-[14px]">
                  <div>
                    <label className={labelClass}>Email Address</label>
                    <input
                      type="email"
                      required
                      value={loginForm.email}
                      onChange={(e) =>
                        setLoginForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Password</label>
                    <input
                      type="password"
                      required
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm((p) => ({ ...p, password: e.target.value }))
                      }
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-[46px] w-full cursor-pointer rounded-[10px] border-0 bg-[#161210] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#4A0E12] disabled:opacity-60"
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </button>
                  <a
                    href={getDistributorPortalLoginUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-[46px] w-full items-center justify-center rounded-[10px] border border-[#161210] bg-transparent font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.14em] text-[#161210] no-underline transition hover:bg-[#161210] hover:text-white"
                  >
                    Sign In as Distributor
                  </a>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-[12px]">
                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                      type="text"
                      required
                      value={regForm.fullName}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, fullName: e.target.value }))
                      }
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email Address</label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={regForm.phone}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      placeholder="07X XXX XXXX"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Default Delivery Address</label>
                    <input
                      type="text"
                      required
                      value={regForm.address}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, address: e.target.value }))
                      }
                      placeholder="Street address, city"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Password (min 6 chars)</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regForm.password}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, password: e.target.value }))
                      }
                      placeholder="Create a password"
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-[46px] w-full cursor-pointer rounded-[10px] border-0 bg-[#161210] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#4A0E12] disabled:opacity-60"
                  >
                    {loading ? "Creating Account..." : "Create Customer Account"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div>
              {/* Signed-in Tabs */}
              <div className="mb-[18px] grid grid-cols-3 gap-[8px] rounded-[10px] border border-[#B88616]/30 bg-white p-[4px]">
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`h-[36px] cursor-pointer rounded-[8px] border-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.08em] transition ${
                    activeTab === "orders"
                      ? "bg-[#161210] text-white"
                      : "bg-transparent text-[#6C6257]"
                  }`}
                >
                  My Orders ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className={`h-[36px] cursor-pointer rounded-[8px] border-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.08em] transition ${
                    activeTab === "profile"
                      ? "bg-[#161210] text-white"
                      : "bg-transparent text-[#6C6257]"
                  }`}
                >
                  Account Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("distributor");
                    if (user.role === "CUSTOMER") {
                      setDistributorForm((previous) => ({
                        ...previous,
                        fullName: profileForm.fullName,
                        address: profileForm.address,
                        contactNumber: profileForm.phone,
                      }));
                    }
                    setError("");
                    setNotice("");
                  }}
                  className={`h-[36px] cursor-pointer rounded-[8px] border-0 px-[4px] font-['Inter',sans-serif] text-[10px] font-semibold uppercase tracking-[0.04em] transition ${
                    activeTab === "distributor"
                      ? "bg-[#161210] text-white"
                      : "bg-transparent text-[#6C6257]"
                  }`}
                >
                  {user.role === "DISTRIBUTOR" ? "Distributor" : "Join Distributor"}
                </button>
              </div>

              {activeTab === "orders" ? (
                <div className="space-y-[12px]">
                  {orders.length === 0 ? (
                    <div className="rounded-[12px] border border-[#B88616]/30 bg-white p-[24px] text-center">
                      <p className="m-0 font-['Cormorant_Garamond',serif] text-[26px] text-[#161210]">
                        No orders yet
                      </p>
                      <p className="mb-0 mt-[6px] font-['Inter',sans-serif] text-[13px] text-[#6C6257]">
                        Orders you place while signed in (or with {user.email}) will appear here.
                      </p>
                    </div>
                  ) : (
                    orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-[12px] border border-[#B88616]/35 bg-white p-[14px]"
                      >
                        <div className="flex items-start justify-between gap-[10px]">
                          <div>
                            <div className="font-['Inter',sans-serif] text-[13px] font-bold text-[#161210]">
                              {order.orderNumber}
                            </div>
                            <div className="font-['Inter',sans-serif] text-[11px] text-[#6C6257]">
                              {new Date(order.placedAt).toLocaleString()} • {order.paymentMethod}
                            </div>
                          </div>
                          <span
                            className={`rounded-full border px-[9px] py-[3px] font-['Inter',sans-serif] text-[10px] font-semibold uppercase ${statusBadgeStyle(
                              order.status
                            )}`}
                          >
                            {order.status.replace(/_/g, " ")}
                          </span>
                        </div>

                        {Array.isArray(order.items) && order.items.length > 0 && (
                          <div className="mt-[10px] space-y-[4px] border-t border-[#B88616]/20 pt-[8px]">
                            {order.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex justify-between font-['Inter',sans-serif] text-[12px] text-[#161210]"
                              >
                                <span>
                                  {item.productName} × {item.quantity}
                                </span>
                                <span className="font-semibold">
                                  {formatLkr(
                                    Number(item.unitRetailPrice || item.unitMarketPrice) *
                                      item.quantity
                                  )}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-[10px] border-t border-[#B88616]/20 pt-[8px] font-['Inter',sans-serif] text-[12px]">
                          <p className="mb-[8px] mt-0 break-words text-[#6C6257]">
                            Delivery address: {order.shippingAddress}
                          </p>
                          <div className="space-y-[5px] text-[#6C6257]">
                            <div className="flex justify-between gap-3">
                              <span>Items subtotal</span>
                              <span>{formatLkr(order.totalMarketRevenue)}</span>
                            </div>
                            <div className="flex justify-between gap-3">
                              <span>Delivery charge</span>
                              <span>{formatLkr(order.deliveryCharge)}</span>
                            </div>
                            <div className="flex justify-between gap-3 border-t border-[#B88616]/15 pt-[6px] font-bold text-[#161210]">
                              <span>Total due</span>
                              <span>
                                {formatLkr(
                                  Number(order.totalMarketRevenue || 0) +
                                    Number(order.deliveryCharge || 0)
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : activeTab === "profile" ? (
                <form onSubmit={handleSaveProfile} className="space-y-[14px]">
                  <div>
                    <label className={labelClass}>Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className={`${inputClass} bg-[#F5EFE4]/50 text-[#6C6257]`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone Number</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Default Delivery Address</label>
                    <input
                      type="text"
                      value={profileForm.address}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, address: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>

                  {error && (
                    <p className="m-0 text-[12px] font-medium text-red-700">{error}</p>
                  )}
                  {notice && (
                    <p className="m-0 text-[12px] font-medium text-amber-800">{notice}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="h-[44px] w-full cursor-pointer rounded-[10px] border-0 bg-[#161210] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#4A0E12]"
                  >
                    {loading ? "Saving..." : "Save Profile"}
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="h-[42px] w-full cursor-pointer rounded-[10px] border border-[#B88616]/40 bg-transparent font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.14em] text-[#161210] transition hover:bg-[#F5EFE4]"
                  >
                    Sign Out
                  </button>
                </form>
              ) : user.role === "DISTRIBUTOR" ? (
                <div className="space-y-[14px]">
                  <div className="rounded-[14px] border border-[#B88616]/35 bg-white p-[18px]">
                    <p className="m-0 font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6C6257]">
                      Your Distributor ID
                    </p>
                    <p className="mb-0 mt-[5px] font-['Inter',sans-serif] text-[22px] font-bold text-[#161210]">
                      {distributor?.distributorCode || "Profile unavailable"}
                    </p>
                    <p className="mb-0 mt-[8px] font-['Inter',sans-serif] text-[12px] text-[#6C6257]">
                      KYC status: {distributor?.kycStatus || "PENDING"}
                    </p>
                    {distributor?.distributorCode && (
                      <>
                        <label className={`${labelClass} mt-[16px]`}>Your Referral Link</label>
                        <input
                          type="text"
                          readOnly
                          value={buildReferralLink(distributor.distributorCode)}
                          className={`${inputClass} text-[11px]`}
                        />
                      </>
                    )}
                  </div>
                  {notice && (
                    <p role="status" className="m-0 rounded-[10px] bg-amber-50 px-[12px] py-[10px] text-[12px] font-medium text-amber-900">
                      {notice}
                    </p>
                  )}
                  <a
                    href={getDistributorPortalLoginUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-[46px] w-full items-center justify-center rounded-[10px] bg-[#161210] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.1em] text-white no-underline transition hover:bg-[#4A0E12]"
                  >
                    Open Distributor Dashboard
                  </a>
                </div>
              ) : (
                <form onSubmit={handleBecomeDistributor} className="space-y-[14px]">
                  <p className="m-0 font-['Inter',sans-serif] text-[13px] leading-[1.5] text-[#6C6257]">
                    Use your existing account to join the distributor network. Your current referral sponsor will be preserved, if you have one.
                  </p>
                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                      type="text"
                      required
                      value={distributorForm.fullName}
                      onChange={(e) => setDistributorForm((p) => ({ ...p, fullName: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Contact Number</label>
                    <input
                      type="tel"
                      required
                      value={distributorForm.contactNumber}
                      onChange={(e) => setDistributorForm((p) => ({ ...p, contactNumber: e.target.value }))}
                      placeholder="07X XXX XXXX"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Address</label>
                    <input
                      type="text"
                      required
                      value={distributorForm.address}
                      onChange={(e) => setDistributorForm((p) => ({ ...p, address: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>NIC</label>
                    <input
                      type="text"
                      required
                      value={distributorForm.nic}
                      onChange={(e) => setDistributorForm((p) => ({ ...p, nic: e.target.value }))}
                      placeholder="National Identity Card No."
                      className={inputClass}
                    />
                  </div>
                  <label className="flex cursor-pointer items-start gap-[10px] rounded-[10px] border border-[#B88616]/30 bg-white p-[12px]">
                    <input
                      type="checkbox"
                      required
                      checked={distributorForm.termsAccepted}
                      onChange={(e) => setDistributorForm((p) => ({ ...p, termsAccepted: e.target.checked }))}
                      className="mt-[2px] h-[16px] w-[16px] shrink-0 accent-[#161210]"
                    />
                    <span className="font-['Inter',sans-serif] text-[12px] leading-[1.5] text-[#6C6257]">
                      I agree to the distributor Terms and Conditions and confirm these details are accurate.
                    </span>
                  </label>
                  {error && (
                    <p role="alert" className="m-0 rounded-[10px] border border-red-200 bg-red-50 px-[12px] py-[9px] text-[12px] font-medium text-red-700">
                      {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={becomingDistributor}
                    className="h-[46px] w-full cursor-pointer rounded-[10px] border-0 bg-[#161210] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#4A0E12] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {becomingDistributor ? "Registering..." : "Become a Distributor"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default CustomerAccountDrawer;

