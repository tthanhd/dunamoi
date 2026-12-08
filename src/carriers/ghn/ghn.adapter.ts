import { IShippingCarrier } from '../carrier.interface';
import { CarrierType, DeliveryStatus } from '../../models/carrier.enum';
import {
  FeeRequest,
  FeeResponse,
  OrderRequest,
  OrderResponse,
  TrackingResponse,
  TrackingCheckpoint,
} from '../../models/dto';
import { GhnApiClient } from './ghn.client';

/**
 * GhnAdapter:
 * Cài đặt IShippingCarrier và chuyển đổi giao tiếp với GhnApiClient.
 */
export class GhnAdapter implements IShippingCarrier {
  private client: GhnApiClient;

  constructor(client?: GhnApiClient) {
    this.client = client || new GhnApiClient();
  }

  public getCarrierType(): CarrierType {
    return CarrierType.GHN;
  }

  // 1. Tính phí vận chuyển
  public async calculateFee(request: FeeRequest): Promise<FeeResponse> {
    // Chuyển đổi từ FeeRequest chuẩn sang Payload của GHN (kg -> gram)
    const ghnPayload = {
      from_district_name: request.fromAddress.district,
      to_district_name: request.toAddress.district,
      weight: Math.round(request.weightInKg * 1000),
      insurance_value: request.insuranceValue,
    };

    const ghnResult = await this.client.getShippingFee(ghnPayload);

    // Chuẩn hóa kết quả trả về
    return {
      carrierType: CarrierType.GHN,
      carrierName: 'Giao Hàng Nhanh',
      serviceType: 'GHN Chuẩn',
      totalFee: ghnResult.data.total,
      estimatedDeliveryDate: new Date(ghnResult.data.expected_delivery_time),
    };
  }

  // 2. Tạo đơn hàng
  public async createOrder(request: OrderRequest): Promise<OrderResponse> {
    // Chuyển đổi dữ liệu chuẩn sang format API GHN
    const ghnPayload = {
      client_order_code: request.internalOrderId,
      from_name: request.sender.fullName,
      from_phone: request.sender.phone,
      from_address: `${request.sender.street}, ${request.sender.ward}, ${request.sender.district}, ${request.sender.province}`,
      to_name: request.receiver.fullName,
      to_phone: request.receiver.phone,
      to_address: `${request.receiver.street}, ${request.receiver.ward}, ${request.receiver.district}, ${request.receiver.province}`,
      weight: Math.round(request.weightInKg * 1000),
      cod_amount: request.codAmount,
      note: request.note || '',
      items: request.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
    };

    const ghnResult = await this.client.createOrder(ghnPayload);

    // Chuẩn hóa OrderResponse
    return {
      carrierType: CarrierType.GHN,
      internalOrderId: request.internalOrderId,
      carrierOrderId: ghnResult.data.order_code,
      trackingCode: ghnResult.data.order_code,
      status: DeliveryStatus.PENDING,
      fee: ghnResult.data.total_fee,
      printLabelUrl: `https://order.ghn.vn/print-order/${ghnResult.data.order_code}`,
      createdAt: new Date(),
    };
  }

  // 3. Tra cứu hành trình đơn hàng
  public async trackOrder(trackingCode: string): Promise<TrackingResponse> {
    const ghnResult = await this.client.getOrderDetail(trackingCode);

    const history: TrackingCheckpoint[] = ghnResult.data.logs.map((log) => ({
      timestamp: new Date(log.updated_date),
      status: this.mapStatus(log.status),
      rawStatusDescription: `GHN: ${log.status}`,
      location: log.location,
    }));

    return {
      trackingCode,
      carrierType: CarrierType.GHN,
      status: this.mapStatus(ghnResult.data.status),
      currentLocation: ghnResult.data.current_warehouse,
      history,
    };
  }

  // Helper map mã trạng thái của GHN về enum DeliveryStatus của hệ thống
  private mapStatus(ghnStatus: string): DeliveryStatus {
    switch (ghnStatus) {
      case 'ready_to_pick':
        return DeliveryStatus.PENDING;
      case 'picking':
        return DeliveryStatus.PICKED_UP;
      case 'delivering':
        return DeliveryStatus.OUT_FOR_DELIVERY;
      case 'delivered':
        return DeliveryStatus.DELIVERED;
      case 'cancel':
        return DeliveryStatus.CANCELLED;
      default:
        return DeliveryStatus.IN_TRANSIT;
    }
  }
}

