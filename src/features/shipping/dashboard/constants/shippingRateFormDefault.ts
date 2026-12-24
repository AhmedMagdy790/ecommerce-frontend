// src/features/shipping/constants/shippingRateFormDefault.ts

import type { ShippingRateFormData } from "../../model/schema/shippingRateSchema";

export const shippingRateDefaultValues: ShippingRateFormData = {
    city_id: 0,
    shipping_courier_id: 0,
    shipping_fee: 0,
    estimated_delivery_from: 1,
    estimated_delivery_to: 3,
    cod_fee: 0,   
    base_cost: 0,
    base_weight: 1,
    extra_per_kg: 0,
    max_weight: null,
    free_shipping_threshold: null,
    is_active: true
};