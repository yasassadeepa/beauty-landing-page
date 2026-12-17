import { createRefClient } from "@kiyona/ref-sdk";

const API_BASE_URL =
  import.meta.env.VITE_REF_API_URL || "http://localhost:8080";
const SITE_API_KEY =
  import.meta.env.VITE_SITE_API_KEY || "kiyona_pub_live_001";

export const refClient = createRefClient({
  apiBaseUrl: API_BASE_URL,
  siteApiKey: SITE_API_KEY,
});

export const buildReferralLink = (distributorId) =>
  refClient.buildReferralLink(distributorId);

export const getStoredReferralId = () => refClient.getStoredReferralCode();

export const captureReferralFromUrl = () => refClient.captureReferralFromUrl();

export const registerDistributor = (payload) =>
  refClient.registerDistributor(payload);

export const placeOrder = (payload) => refClient.placeOrder(payload);

export const registerCustomer = (payload) =>
  refClient.registerCustomer(payload);

export const loginCustomer = (email, password) =>
  refClient.loginCustomer(email, password);

export const getCustomerProfile = () => refClient.getCustomerProfile();

export const updateCustomerProfile = (payload) =>
  refClient.updateCustomerProfile(payload);

export const getCustomerOrders = () => refClient.getCustomerOrders();

export const logoutCustomer = () => refClient.logoutCustomer();

export const getCustomerToken = () => refClient.getCustomerToken();
