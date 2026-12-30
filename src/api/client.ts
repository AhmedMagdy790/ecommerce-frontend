import axiosInstance from "@/api/axios-instance";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { EntityId } from "@/shared/types/entity";
import type { AxiosRequestConfig } from "axios";
import { request, type RequestOptions } from "./request";

// 1. واجهة المستخدم (Storefront API)
export const storeApi = {
  getProducts: <T = any>( params?: Record<string, any>, signal?: AbortSignal, ) => request<T>( () => axiosInstance.get(API_ENDPOINTS.products.list, { params, signal }), { signal }),
  getProductById: <T = any>(slug: string) => request<T>(() => axiosInstance.get(API_ENDPOINTS.products.bySlug(slug))),

  getCategories: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.categories.list, { params })),
  getCategoryById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.categories.details(id))),

  getCart: <T = any>(config?: AxiosRequestConfig) => request<T>(() => axiosInstance.get(API_ENDPOINTS.cart.list, config)),
  mergeCart: <T = any, D = Record<string, any>>(data: D, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.post(API_ENDPOINTS.cart.merge, data, config)),
  addToCart: <T = any, D = Record<string, any>>(data: D, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.post(API_ENDPOINTS.cart.add, data, config)),
  updateCartItem: <T = unknown>(id: string | number, data: { quantity: number }, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.put(API_ENDPOINTS.cart.update(id), data, config)),
  removeFromCart: <T = any>(id: string | number, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.cart.destroy(id), config)),
  clearCart: <T = any>(config?: AxiosRequestConfig) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.cart.clear, config)),

  getCheckout: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.checkout.index)),
  submitCheckout: <T = any, D = Record<string, any>>(data: D, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.post(API_ENDPOINTS.checkout.store, data, config)),
  applyCoupon: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.checkout.applyCoupon, data)),
  removeCoupon: <T = any>() => request<T>(() => axiosInstance.delete(API_ENDPOINTS.checkout.removeCoupon)),
  setCheckoutShipping: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.checkout.shipping, data)),

  // Shipping
  optionsShippingAll: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.shipping.couriers)),
  optionsShipping: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.shipping.options, data)),
  calculateShipping: <T = any, D = Record<string, any>>(data: D, options?: { signal?: AbortSignal }) => request<T>(() => axiosInstance.post(API_ENDPOINTS.shipping.calculate, data, { signal: options?.signal }), { signal: options?.signal }),
  availableRatesShipping: <T = any>(cityId: string | number, params: { weight: number; subtotal: number; payment_method?: string }) => request<T>(() => axiosInstance.get(API_ENDPOINTS.shipping.availableRates(cityId), { params })),

  getAddresses: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.addresses.list, { params })),
  createAddress: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.addresses.store, data)),
  getAddressById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.addresses.details(id))),
  updateAddress: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.addresses.update(id), data)),
  deleteAddress: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.addresses.destroy(id))),
  setDefaultAddress: <T = any>(id: string | number) => request<T>(() => axiosInstance.post(API_ENDPOINTS.addresses.setDefault(id))),

  getPageBySlug: <T = any>(slug: string) => request<T>(() => axiosInstance.get(API_ENDPOINTS.pages.bySlug(slug))),
  getNavigationMenu: <T = any>(location: string = 'header') => request<T>(() => axiosInstance.get(API_ENDPOINTS.navigation.show(location))),
  getSectionById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.sections.bySlug(String(id)))),

  getCountries: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.geo.countries)),
  getCities: <T = any>(countryId: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.geo.cities(countryId))),
  checkoutShipping: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.checkoutShipping, data)),

  getPaymentGateways: <T = any>(params?: Record<string, any>, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.get(API_ENDPOINTS.payments.getGateways, { ...config, params: { ...config?.params, ...params } })),
  getPaypalCapture: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.payments.paypalCapture, data)),
  getStripeCheckoutStatus: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.payments.stripeStatus, data)),

  getAllSettings: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.settings.getAll)),
};

// 2. واجهة الإدارة (Admin API)
export const adminApi = {
  // System Diagnostics
  runDiagnostics: <T = unknown>() => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.diagnostics.run)),
  getDiagnostics: <T = unknown>(diagnosticId: string) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.diagnostics.details(diagnosticId))),
  testReverb: <T = unknown>(diagnosticId: string) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.diagnostics.reverbTest(diagnosticId))),
  acknowledgeReverb: <T = unknown>(diagnosticId: string) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.diagnostics.reverbAck(diagnosticId))),
  testOrderCreatedEvent: <T = unknown>(diagnosticId: string) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.diagnostics.orderCreatedTest(diagnosticId))),
  acknowledgeOrderCreatedEvent: <T = unknown>(diagnosticId: string) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.diagnostics.orderCreatedAck(diagnosticId))),

  // Categories
  getCategories: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.categories.list, { params })),
  createCategory: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.categories.store, data), { showSuccess: true }),
  getTrashedCategories: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.categories.trashed, { params })),
  getCategoryById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.categories.details(id))),
  updateCategory: <T = any, D = Record<string, any>>(id: string | number, data: D, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.categories.update(id), data, config)),
  patchCategory: <T = any, D = Record<string, any>>(id: string | number, data: D, config?: AxiosRequestConfig) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.categories.patch(id), data, config), { showSuccess: true }),
  deleteCategory: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.categories.destroy(id)), { showSuccess: true }),
  forceDeleteCategory: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.categories.forceDelete(id)), { showSuccess: true }),
  restoreCategory: <T = any>(id: string | number) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.categories.restore(id)), { showSuccess: true }),
  toggleCategoryStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.categories.status(id)), { showSuccess: true }),

  // Products
  getProducts: <T = any>(params?: Record<string, any>, opts?: { force?: boolean }) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.products.list, { params }), { cacheKey: `products:active:${JSON.stringify(params ?? {})}`, ttlMs: 60_000, force: opts?.force }),
  getProductById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.products.show(id))),
  getTrashedProducts: <T = any>(params?: Record<string, any>, opts?: { force?: boolean }) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.products.trashed, { params }), { cacheKey: `products:trashed:${JSON.stringify(params ?? {})}`, force: opts?.force }),
  createProduct: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.products.store, data), { showSuccess: true, invalidate: "products:" }),
  updateProduct: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.products.update(id), data), { showSuccess: true, invalidate: "products:" }),
  deleteProduct: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.products.destroy(id)), { showSuccess: true, invalidate: "products:" }),
  forceDeleteProduct: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.products.forceDelete(id)), { showSuccess: true, invalidate: "products:" }),
  restoreProduct: <T = any>(id: string | number) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.products.restore(id)), { showSuccess: true, invalidate: "products:" }),
  toggleProductStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.products.toggleStatus(id)), { showSuccess: true, invalidate: "products:" }),

  // Product Snapshot
  publishProductSnapshots: <T = any, D = Record<string, any>>( data?: D ) => request<T>( () => axiosInstance.post( API_ENDPOINTS.admin.productSnapshots.publish, data ?? {} ), { showSuccess: true, invalidate: "shop:snapshots:", } ),
  // CMS Snapshots (Cloudflare R2)
  getCmsSnapshotOptions: <T = any>(opts?: { force?: boolean }) => request<T>( () => axiosInstance.get(API_ENDPOINTS.admin.cmsSnapshots.options), { cacheKey: "cms:snapshots:options", ttlMs: 60_000, force: opts?.force, } ),
  syncCmsSnapshots: <T = any, D = Record<string, any>>(data?: D) => request<T>( () => axiosInstance.post(API_ENDPOINTS.admin.cmsSnapshots.sync, data ?? {}), { showSuccess: true, invalidate: "cms:snapshots:", } ),
  publishCmsSnapshots: <T = any, D = Record<string, any>>( data?: D ) => request<T>( () => axiosInstance.post( API_ENDPOINTS.admin.cmsSnapshots.publish, data ?? {} ), { showSuccess: true, invalidate: "cms:snapshots:", } ),

  // Variants
  getVariants: <T = any, P = Record<string, any>>(params?: P) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.variants.index, { params })),
  createVariant: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.variants.store, data)),
  getTrashedVariants: <T = any, P = Record<string, any>>(params?: P) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.variants.trashed, { params })),
  getVariantById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.variants.details(id))),
  updateVariant: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.variants.update(id), data)),
  deleteVariant: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.variants.destroy(id))), // Soft delete
  forceDeleteVariant: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.variants.forceDelete(id))),
  restoreVariant: <T = any>(id: string | number) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.variants.restore(id))),
  toggleVariantStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.variants.toggleStatus(id))),

  // Inventories
  getInventories: <T = any, P = Record<string, any>>(params?: P) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.inventories.list, { params })),
  createInventory: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.inventories.store, data), { showSuccess: true }),
  getInventoryById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.inventories.details(id))),
  updateInventory: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.inventories.update(id), data), { showSuccess: true }),
  deleteInventory: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.inventories.delete(id)), { showSuccess: true }),

  // Orders
  getOrders: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.orders.list, { params })),
  getTrashedOrders: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.orders.trashed, { params })),
  getOrderById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.orders.details(id))),
  updateOrder: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.orders.update(id), data)),
  createOrder: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.orders.store, data), { showSuccess: true }),
  deleteOrder: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.orders.destroy(id))),
  forceDeleteOrder: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.orders.forceDelete(id))),
  restoreOrder: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.orders.restore(id))),
  updateOrderPaymentStatus: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.orders.paymentStatus(id), data)),
  updateOrderStatus: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.orders.status(id), data)),

  // Customers
  getCustomers: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.customers.list, { params })),
  createCustomer: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.customers.store, data)),
  getCustomerById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.customers.details(id))),
  updateCustomer: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.customers.update(id), data), { showSuccess: true }),
  patchCustomer: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.customers.patch(id), data), { showSuccess: true }),
  deleteCustomer: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.customers.destroy(id)), { showSuccess: true }),

  // Roles
  getRoles: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.roles.list, { params })),
  getAllPermissions: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.roles.permissionsList)),
  getRoleById: <T = any>(id: EntityId) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.roles.details(id))),
  updateRolePermissions: <T = any, D = any>(id: EntityId, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.roles.updatePermissions(id), data), { showSuccess: true }),

  // Manger
  getAdminRoles: <T = any>(id: EntityId) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.managers.getRoles(id))),
  updateAdminRoles: <T = unknown, D = { roles: EntityId[] }>(id: EntityId, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.managers.updateRoles(id), data), { showSuccess: true }),
  toggleAdminStatus: <T = unknown, D = unknown>(id: EntityId, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.managers.toggle(id), data), { showSuccess: true }),
  getManagers: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.managers.list, { params })),
  createManager: <T = any, D = any>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.managers.store, data), { showSuccess: true }),
  getManagerById: <T = any>(id: EntityId) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.managers.details(id))),
  updateManager: <T = any, D = any>(id: EntityId, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.managers.update(id), data), { showSuccess: true }),
  patchManager: <T = any, D = any>(id: EntityId, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.managers.patch(id), data), { showSuccess: true }), // تم تصحيح id هنا
  deleteManager: <T = any>(id: EntityId) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.managers.destroy(id)), { showSuccess: true }),

  // Couriers
  getCouriers: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.couriers.list, { params })),
  getCouriersOptions: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.couriers.options)),
  createCourier: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.couriers.store, data)),
  getTrashedCouriers: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.couriers.trashed, { params })),
  updateCourier: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.couriers.update(id), data), { showSuccess: true }),
  deleteCourier: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.couriers.destroy(id)), { showSuccess: true }),
  forceDeleteCourier: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.couriers.forceDelete(id)), { showSuccess: true }),
  restoreCourier: <T = any>(id: string | number) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.couriers.restore(id)), { showSuccess: true }),
  toggleCourier: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.couriers.toggle(id)), { showSuccess: true }),

  // Cities
  getCities: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.cities.index(), { params })),
  getCitiesListByCountry: <T = any>( countryId: string | number, options?: Pick<RequestOptions, "force" | "signal" | "ttlMs"> ) => request<T>( () => axiosInstance.get(API_ENDPOINTS.admin.cities.listByCountry(countryId), { signal: options?.signal, }), { cacheKey: `admin:cities:list-by-country:${countryId}`, ttlMs: options?.ttlMs ?? 60_000, force: options?.force, signal: options?.signal, } ),
  createCity: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.cities.store, data)),
  updateCity: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.cities.update(id), data)),
  deleteCity: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.cities.destroy(id))),
  toggleCity: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.cities.toggle(id))),
  setCityShippingRate: <T = any, D = Record<string, any>>(cityId: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.cities.setShippingRate(cityId), data)),
  removeCityShippingRate: <T = any>(cityId: string | number, courierId: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.cities.removeShippingRate(cityId, courierId))),

  // Countries
  getCountries: <T = any>(params?: Record<string, any>, options?: RequestOptions) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.countries.index, { params }), options),
  createCountry: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.countries.store, data), { showSuccess: true }),
  updateCountry: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.countries.update(id), data), { showSuccess: true }),
  deleteCountry: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.countries.destroy(id)), { showSuccess: true }),
  toggleCountry: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.countries.toggle(id)), { showSuccess: true }),
  bulkUpdateCountryStatus: <T = any>(payload: Record<string, any>) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.countries.bulkStatus, payload), { showSuccess: true }),
  countrieImport: <T = any>() => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.countries.countrieImport(), {}, { timeout: 180000 })),

  // Pages
  getPages: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.pages.list, { params })),
  createPage: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.pages.store, data), { showSuccess: true }),
  getPageById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.pages.details(id))),
  updatePage: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.pages.update(id), data)),
  patchPage: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.pages.patch(id), data), { showSuccess: true }),
  deletePage: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.pages.destroy(id)), { showSuccess: true }),
  togglePageStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.pages.status(id))),

  // NavMenus
  getMenus: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.navigation.list, { params })),
  createMenu: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.navigation.store, data), { showSuccess: true }),
  getMenuById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.navigation.details(id))),
  updateMenu: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.navigation.update(id), data), { showSuccess: true }),
  patchMenu: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.navigation.patch(id), data), { showSuccess: true }),
  deleteMenu: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.navigation.destroy(id)), { showSuccess: true }),
  toggleMenuStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.navigation.status(id)), { showSuccess: true }),
  getLocations: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.navigation.getLocations())),

  
  // NavMenuItems
  createMenuItem: <T = any, D = Record<string, any>>(menuId: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.navigation.items.store(menuId), data), { showSuccess: true }),
  updateMenuItem: <T = any, D = Record<string, any>>(itemId: string | number, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.navigation.items.update(itemId), data), { showSuccess: true }),
  deleteMenuItem: <T = any>(itemId: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.navigation.items.destroy(itemId)), { showSuccess: true }),
  
  // NavMenus SnapShot
  publishNavigationSnapshots: <T = any, D = Record<string, any>>( data?: D ) => request<T>( () => axiosInstance.post( API_ENDPOINTS.admin.navigationSnapshots.publish, data ?? {} ), { showSuccess: true, invalidate: "shop:snapshots:", } ),

  // Sections
  getSections: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.sections.list, { params })),
  createSection: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.sections.store, data), { showSuccess: true }),
  getSectionById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.sections.details(id))),
  updateSection: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.sections.update(id), data), { showSuccess: true }),
  patchSection: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.sections.patch(id), data), { showSuccess: true }),
  deleteSection: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.sections.destroy(id)), { showSuccess: true }),
  toggleSectionStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.sections.status(id)), { showSuccess: true }),

  // Section Items
  getSectionItems: <T = any>(sectionId: string | number, params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.sections.items.list(sectionId), { params })),
  createSectionItem: <T = any, D = Record<string, any>>(sectionId: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.sections.items.store(sectionId), data), { showSuccess: true }),
  getSectionItemById: <T = any>(itemId: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.sections.items.details(itemId))),
  updateSectionItem: <T = any, D = Record<string, any>>(itemId: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.sections.items.update(itemId), data), { showSuccess: true }),
  patchSectionItem: <T = any, D = Record<string, any>>(itemId: string | number, data: D) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.sections.items.patch(itemId), data), { showSuccess: true }),
  deleteSectionItem: <T = any>(itemId: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.sections.items.destroy(itemId)), { showSuccess: true }),
  reorderSectionItems: <T = any, D = Record<string, any>>(sectionId: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.sections.items.reorder(sectionId), data), { showSuccess: true }),

  // Shipping
  getShippingRates: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.shipping.listRates, { params })),
  getShippingRatesByCourier: <T = any>(courierId: string | number, params?: Record<string, unknown>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.shipping.getRatesByCourier(courierId), {params })),
  deleteShippingRate: <T = any>(rateId: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.shipping.deleteRate(rateId))),
  toggleShippingRateStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.shipping.toggleRateStatus(id))),
  getCityShippingOptions: <T = any>(cityId: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.shipping.getCityOptions(cityId))),
  updateShippingRate: <T = any, D = Record<string, any>>(cityId: string | number, rateId: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.shipping.updateRate(cityId, rateId), data)),
  storeShippingRate: <T = any, D = Record<string, any>>(cityId: string | number, data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.shipping.storeRate(cityId), data)),
  bulkStoreShippingRates: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.shipping.bulkStore, data, { timeout: 120_000 })),

  // Payment Gateways
  getPaymentGateways: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.paymentGateways.list, { params })),
  getTrashedPaymentGateways: <T = any>(params?: Record<string, any>) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.paymentGateways.trashed, { params })),
  createPaymentGateway: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.admin.paymentGateways.store, data)),
  updatePaymentGateway: <T = any, D = Record<string, any>>(id: string | number, data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.paymentGateways.update(id), data)),
  editPaymentGateway: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.paymentGateways.edit(id))),
  deletePaymentGateway: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.paymentGateways.destroy(id)), { showSuccess: true }),
  forceDeletePaymentGateway: <T = any>(id: string | number) => request<T>(() => axiosInstance.delete(API_ENDPOINTS.admin.paymentGateways.forceDestroy(id)), { showSuccess: true }),
  restorePaymentGateway: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.paymentGateways.restore(id)), { showSuccess: true }),
  togglePaymentGatewayStatus: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.paymentGateways.toggleStatus(id))),
  togglePaymentGatewayTestMode: <T = any>(id: string | number) => request<T>(() => axiosInstance.patch(API_ENDPOINTS.admin.paymentGateways.toggleTestMode(id))),
  getPaymentGatewayOptions: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.admin.paymentGateways.paymentGatewayOptions)),

  // Settings
  updateSettings: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.admin.settings.update, data)),
};

// 3. المصادقة والبروفايل
export const authApi = {
  login: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.login, data)),
  forgotPassword: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.forgotPassword, data)),
  resetPassword: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.resetPassword, data)),
  loginWithGoogle: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.google, data)),
  register: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.register, data)),
  resendVerificationEmail: <T = any, D = { email?: string } | undefined>( data?: D ) => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.resendVerification, data ?? {}) ),
  verifyEmail: <T = any>(verifyUrl: string) => request<T>(() => axiosInstance.get(verifyUrl)),
  logout: <T = any>(accessToken: string) => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.logout, {}, { headers: { Authorization: `Bearer ${accessToken}` } })),
  me: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.auth.me)),
  refresh: <T = any>() => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.refresh)),
  getAccessToken: <T = any>() => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.getAccessToken)),
  rotateRefresh: <T = any>() => request<T>(() => axiosInstance.post(API_ENDPOINTS.auth.rotateRefresh)),
};

export const profileApi = {
  updateProfile: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.put(API_ENDPOINTS.profile.update, data), { showSuccess: true }),
  updatePassword: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.profile.updatePassword, data), { showSuccess: true }),
  updateAvatar: <T = any, D = Record<string, any>>(data: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.profile.updateAvatar, data), { showSuccess: true }),
};

// 4. الطلبات والـ Storefront الخاصة بالمستخدم
export const orderApi = {
  getMyOrders: <T = any>() => request<T>(() => axiosInstance.get(API_ENDPOINTS.orders.myOrders)),
  retryPayment: <T = any, D = Record<string, any>>(id: string | number, data?: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.orders.retryPayment(id), data)),
  getPaymentGateways: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.orders.paymentGateways(id))),
  getOrderById: <T = any>(id: string | number) => request<T>(() => axiosInstance.get(API_ENDPOINTS.orders.details(id))),
  cancelOrder: <T = any, D = Record<string, any>>(id: string | number, data?: D) => request<T>(() => axiosInstance.post(API_ENDPOINTS.orders.cancel(id), data)),
};