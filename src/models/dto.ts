import { CarrierType, DeliveryStatus } from './carrier.enum';

export interface Address {
  fullName: string;
  phone: string;
  street: string;
  ward: string;
  district: string;
  province: string;
}

export interface PackageItem {
  name: string;
  quantity: number;
  weightInKg: number;
  price: number;
}

// 1. Phí vận chuyển (Fee DTOs)
export interface FeeRequest {
  fromAddress: Address;
  toAddress: Address;
  weightInKg: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  insuranceValue?: number;
}

export interface FeeResponse {
  carrierType: CarrierType;
  carrierName: string;
  serviceType: string;
  totalFee: number;
  estimatedDeliveryDate: Date;
}

// 2. Tạo đơn hàng (Order Creation DTOs)
export interface OrderRequest {
  internalOrderId: string;
  sender: Address;
  receiver: Address;
  items: PackageItem[];
  weightInKg: number;
  codAmount: number;
  note?: string;
}

export interface OrderResponse {
  carrierType: CarrierType;
  internalOrderId: string;
  carrierOrderId: string;
  trackingCode: string;
  status: DeliveryStatus;
  fee: number;
  printLabelUrl: string;
  createdAt: Date;
}

// 3. Tra cứu trạng thái đơn hàng (Tracking DTOs)
export interface TrackingCheckpoint {
  timestamp: Date;
  status: DeliveryStatus;
  rawStatusDescription: string;
  location: string;
}

export interface TrackingResponse {
  trackingCode: string;
  carrierType: CarrierType;
  status: DeliveryStatus;
  currentLocation: string;
  history: TrackingCheckpoint[];
}

