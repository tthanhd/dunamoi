import { CarrierType } from '../models/carrier.enum';
import {
  FeeRequest,
  FeeResponse,
  OrderRequest,
  OrderResponse,
  TrackingResponse,
} from '../models/dto';

/**
 * Target Interface trong Adapter Pattern.
 * Mọi đơn vị vận chuyển (GHN, Viettel Post, Ninja Van...)
 * bắt buộc phải cài đặt 3 phương thức chuẩn này.
 */
export interface IShippingCarrier {
  getCarrierType(): CarrierType;
  calculateFee(request: FeeRequest): Promise<FeeResponse>;
  createOrder(request: OrderRequest): Promise<OrderResponse>;
  trackOrder(trackingCode: string): Promise<TrackingResponse>;
}

