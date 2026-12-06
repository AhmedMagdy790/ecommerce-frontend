
import { useQuery } from "@tanstack/react-query";
import { storeApi } from "@/api/client";
import type { ShippingOption } from "@/features/shipping/model/types/shipping.types";

export function useShippingOptions(cityId?: number | string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["shipping-options", cityId],
    queryFn: async () => {
      if (!cityId) return [];

      const response = await storeApi.optionsShipping({
        city_id: cityId,
      });

      const rawData = response?.data;

      const optionsArray =
        rawData?.shipping_options ??
        rawData?.data?.shipping_options ??
        [];

      return Array.isArray(optionsArray) ? optionsArray : [];
    },
    enabled: !!cityId,
    staleTime: 1000 * 60 * 5,
  });

  const options: ShippingOption<string>[] = (data ?? []).map((item) => {
    const courier = item.courier;

    return {
      id: item.id,
      shipping_rate_id: item.shipping_rate_id ?? item.id,

      code: courier?.code,
      name: courier?.name ?? "",
      description: courier?.description,
      logo: courier?.logo,
      logo_url: courier?.logo_url,
      phone: courier?.phone,
      email: courier?.email,

      supports_cod: courier?.supports_cod ?? false,
      is_active: item.is_active && courier?.is_active,

      cost: item.cost,
      cod_fee: item.cod_fee,
      currency: item.currency,

      delivery: {
        from: item.delivery?.from,
        to: item.delivery?.to,
      },
    };
  });

  return {
    options,
    loading: isLoading,
    error: error instanceof Error ? error.message : null,
  };
}