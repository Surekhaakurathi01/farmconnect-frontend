import { apiClient, extractResponseData } from "./apiClient";

const sanitizeProduct = (product = {}) => ({
  id: product.id || product.productId || Date.now(),
  cropName: product.cropName || product.name || "",
  quantity: product.quantity || "",
  pricePerUnit: product.pricePerUnit || product.price || "",
  location: product.location || product.pickupLocation || "",
  harvestDate: product.harvestDate || product.availableFrom || "Not specified",
  notes: product.notes || product.description || "No extra details provided.",
  seller: product.seller || product.farmerName || product.farmer || "Unknown Farmer",
  createdAt: product.createdAt || new Date().toLocaleString(),
  ...product,
});

const sanitizeProducts = (products) => {
  if (!Array.isArray(products)) {
    return [];
  }

  return products.map(sanitizeProduct);
};

const extractProductList = (responseData) => {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  if (Array.isArray(responseData?.products)) {
    return responseData.products;
  }

  if (Array.isArray(responseData?.items)) {
    return responseData.items;
  }

  if (responseData?.product) {
    return [responseData.product];
  }

  return [];
};

export const getAllProducts = async (defaultProducts = []) => {
  const response = await apiClient.get("/api/public/products", { skipAuth: true });
  const products = sanitizeProducts(extractProductList(extractResponseData(response)));
  if (products.length > 0) {
    return products;
  }
  return sanitizeProducts(defaultProducts);
};

export const getProductById = async (productId) => {
  const response = await apiClient.get(`/api/public/products/${productId}`, { skipAuth: true });
  const data = extractResponseData(response);
  return sanitizeProduct(data?.product || data);
};

export const fetchFarmerProducts = async (farmerId, defaultProducts = []) => {
  // Backend infers farmerId from authenticated user
  const response = await apiClient.get("/api/farmer/products");
  const products = sanitizeProducts(extractProductList(extractResponseData(response)));
  if (products.length > 0) {
    return products;
  }
  return sanitizeProducts(defaultProducts);
};

export const createProduct = async (farmerId, productData) => {
  const payload = sanitizeProduct({
    ...productData,
    farmerId,
  });

  // Backend infers farmerId from authenticated user
  const response = await apiClient.post("/api/farmer/products", payload);
  const createdProduct = sanitizeProduct(extractResponseData(response)?.product || extractResponseData(response) || payload);

  return {
    product: createdProduct,
  };
};

export const updateProduct = async (productId, updates) => {
  const response = await apiClient.put(`/api/farmer/product/${productId}`, updates);
  return sanitizeProduct(extractResponseData(response)?.product || extractResponseData(response) || updates);
};

export const deleteProduct = async (productId) => {
  await apiClient.delete(`/api/farmer/product/${productId}`);
  return true;
};