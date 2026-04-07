import { apiClient, extractResponseData } from "./apiClient";
import { getAllProducts } from "./productService";

const DISCUSSIONS_KEY = "public_discussions";
const DIRECT_SALES_KEY = "direct_crop_sales";
const ORDERS_KEY = "public_crop_orders";
const EXPERT_SUGGESTIONS_KEY = "expert_suggestions";

export const DEFAULT_OPPORTUNITIES = [
  {
    id: 1,
    sector: "Agri Finance",
    title: "Low-interest Crop Loan Camp",
    description: "Partner banks are offering low-interest seasonal credit for small farmers.",
    contact: "District Agri Office",
  },
  {
    id: 2,
    sector: "Agri Supply",
    title: "Certified Seed Distribution Week",
    description: "Verified seed suppliers are distributing region-specific high-yield seed varieties.",
    contact: "State Seed Corporation",
  },
  {
    id: 3,
    sector: "Market Linkage",
    title: "Farmer-Direct Buyer Meet",
    description: "Connect farmers directly with wholesale buyers to improve farm-gate prices.",
    contact: "Market Committee",
  },
];

export const DEFAULT_INITIATIVES = [
  "Village soil-testing drive every Saturday",
  "Water-saving irrigation awareness campaign",
  "Farmer field school for pest scouting",
];

const readArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const writeArray = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const buildDefaultTipsFallback = () => [{
  id: "fallback",
  title: "Awareness content will appear here",
  suggestion: "Experts can publish educational tips for public learning.",
  expert: "FarmConnect",
}];

const getLocalPortalData = () => {
  const tips = readArray(EXPERT_SUGGESTIONS_KEY).slice(0, 6);
  const discussions = readArray(DISCUSSIONS_KEY);
  const directSalesListings = readArray(DIRECT_SALES_KEY);

  return {
    tips,
    discussions,
    directSalesListings,
    experts: [],
    farmers: [],
    opportunities: DEFAULT_OPPORTUNITIES,
    initiatives: DEFAULT_INITIATIVES,
  };
};

export const fetchPublicPortalData = async () => {
  const localData = getLocalPortalData();
  const [productsResponse, expertsResponse, farmersResponse] = await Promise.all([
    getAllProducts(),
    apiClient.get("/api/public/experts", { skipAuth: true }),
    apiClient.get("/api/public/farmers", { skipAuth: true }),
  ]);

  return {
    tips: localData.tips,
    opportunities: DEFAULT_OPPORTUNITIES,
    initiatives: DEFAULT_INITIATIVES,
    discussions: localData.discussions,
    directSalesListings: Array.isArray(productsResponse) ? productsResponse : [],
    experts: extractProfiles(extractResponseData(expertsResponse)),
    farmers: extractProfiles(extractResponseData(farmersResponse)),
  };
};

export const createPublicDiscussion = async ({ name, message }) => {
  const payload = {
    name: name.trim(),
    message: message.trim(),
  };

  const createdPost = {
    id: Date.now(),
    name: payload.name,
    message: payload.message,
    createdAt: new Date().toLocaleString(),
  };

  const existing = readArray(DISCUSSIONS_KEY);
  writeArray(DISCUSSIONS_KEY, [createdPost, ...existing]);
  return createdPost;
};

export const createCropPurchaseRequest = async ({ listing, buyerName, buyerContact, currentListings }) => {
  const payload = {
    listingId: listing.id,
    buyerName: buyerName.trim(),
    buyerContact: buyerContact.trim(),
  };

  const fallbackResult = () => {
    const purchaseRecord = {
      id: Date.now(),
      listingId: listing.id,
      cropName: listing.cropName,
      quantity: listing.quantity,
      pricePerUnit: listing.pricePerUnit,
      seller: listing.seller,
      location: listing.location,
      buyerName: payload.buyerName,
      buyerContact: payload.buyerContact,
      purchasedAt: new Date().toLocaleString(),
    };

    const existingOrders = readArray(ORDERS_KEY);
    writeArray(ORDERS_KEY, [purchaseRecord, ...existingOrders]);

    const updatedListings = currentListings.filter((item) => item.id !== listing.id);
    writeArray(DIRECT_SALES_KEY, updatedListings);

    return {
      updatedListings,
      message: `Purchase request sent for ${listing.cropName}. Farmer ${listing.seller} can now connect with you directly.`,
    };
  };

  return fallbackResult();
};

export const getTipsWithFallback = (tips) => {
  return tips.length > 0 ? tips : buildDefaultTipsFallback();
};

const extractProfiles = (data) => {
  if (Array.isArray(data)) {
    return data;
  }
  if (Array.isArray(data?.items)) {
    return data.items;
  }
  if (Array.isArray(data?.users)) {
    return data.users;
  }
  return [];
};
