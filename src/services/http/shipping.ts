import api from '@/lib/api';
import type { ShippingDestination, ShippingRate } from '@/types';

export interface DestinationsResponse {
  success: boolean;
  destinations: ShippingDestination[];
}

export interface ShippingRatesPayload {
  destinationId: string;
  weight?: number;
  products?: Array<{ product: string; quantity: number }>;
  courier?: string;
}

export interface ShippingRatesResponse {
  success: boolean;
  originId: string;
  destinationId: string;
  weight: number;
  rates: ShippingRate[];
}

export const searchDestinations = (search: string, limit = 10, offset = 0) =>
  api
    .get<DestinationsResponse>('/shipping/destinations', {
      params: { search, limit, offset },
    })
    .then((res) => res.data);

export const calculateShippingRates = (payload: ShippingRatesPayload) =>
  api.post<ShippingRatesResponse>('/shipping/rates', payload).then((res) => res.data);
