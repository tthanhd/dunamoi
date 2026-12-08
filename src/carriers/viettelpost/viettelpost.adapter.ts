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
import { ViettelPostApiClient } from './viettelpost.client';

/**
 * ViettelPostAdapter:
 * Cài đặt IShippingCarrier và chuyển đổi giao tiếp với ViettelPostApiClient.
 */
export class ViettelPostAdapter implements IShippingCarrier {
  private client: ViettelPostApiClient;

  constructor(client?: ViettelPostApiClient) {
    this.client = client || new ViettelPostApiClient();
  }

  public getCarrierType(): CarrierType {
    return CarrierType.VIETTEL_POST;
  }

  // 1. Tính phí vận chuyển
  public async calculateFee(request: FeeRequest): Promise<FeeResponse> {
    const vtpPayload = {
      PRODUCT_WEIGHT: Math.round(request.weightInKg * 1000),
      SENDER_PROVINCE: request.fromAddress.province,
      RECEIVER_PROVINCE: request.toAddress.province,
      ORDER_SERVICE: 'VCN', // Viettel Post Chuyển phát nhanh
    };

    const vtpResult = await this.client.tinhCuocVanChuyen(vtpPayload);

    // Tính ngày giao dự kiến từ KPI_HT (số giờ)
    const estimatedDate = new Date();
    estimatedDate.setHours(estimatedDate.getHours() + (vtpResult.data.KPI_HT || 48));

    return {
      carrierType: CarrierType.VIETTEL_POST,
      carrierName: 'Viettel Post',
      serviceType: 'Chuyển phát nhanh (VCN)',
      totalFee: vtpResult.data.MONEY_TOTAL,
      estimatedDeliveryDate: estimatedDate,
    };
  }

  // 2. Tạo đơn hàng
  public async createOrder(request: OrderRequest): Promise<OrderResponse> {
    const vtpPayload = {
      ORDER_NUMBER: request.internalOrderId,
      SENDER_FULLNAME: request.sender.fullName,
      SENDER_PHONE: request.sender.phone,
      SENDER_ADDRESS: `${request.sender.street}, ${request.sender.ward}, ${request.sender.district}, ${request.sender.province}`,
      RECEIVER_FULLNAME: request.receiver.fullName,
      RECEIVER_PHONE: request.receiver.phone,
      RECEIVER_ADDRESS: `${request.receiver.street}, ${request.receiver.ward}, ${request.receiver.district}, ${request.receiver.province}`,
      PRODUCT_WEIGHT: Math.round(request.weightInKg * 1000),
      MONEY_COLLECTION: request.codAmount,
      ORDER_NOTE: request.note || '',
    };

    const vtpResult = await this.client.taoPhieuGui(vtpPayload);

    return {
      carrierType: CarrierType.VIETTEL_POST,
      internalOrderId: request.internalOrderId,
      carrierOrderId: vtpResult.data.ORDER_NUMBER,
      trackingCode: vtpResult.data.ORDER_NUMBER,
      status: DeliveryStatus.PENDING,
      fee: vtpResult.data.MONEY_TOTAL,
      printLabelUrl: `https://viettelpost.vn/print?order=${vtpResult.data.ORDER_NUMBER}`,
      createdAt: new Date(),
    };
  }

  // 3. Tra cứu hành trình đơn hàng
  public async trackOrder(trackingCode: string): Promise<TrackingResponse> {
    const vtpResult = await this.client.theoDoiDonHang(trackingCode);

    const history: TrackingCheckpoint[] = vtpResult.data.TRACKING_LOGS.map((log) => ({
      timestamp: new Date(log.DATE_TIME),
      status: this.mapLogStatus(log.STATUS_NAME),
      rawStatusDescription: `VTP: ${log.STATUS_NAME}`,
      location: log.POST_OFFICE_NAME,
    }));

    return {
      trackingCode,
      carrierType: CarrierType.VIETTEL_POST,
      status: this.mapStatusCode(vtpResult.data.ORDER_STATUS),
      currentLocation: vtpResult.data.CURRENT_POST_OFFICE,
      history,
    };
  }

  // Ánh xạ mã số trạng thái Viettel Post sang enum chuẩn
  private mapStatusCode(code: number): DeliveryStatus {
    switch (code) {
      case 100:
        return DeliveryStatus.PENDING;
      case 200:
        return DeliveryStatus.PICKED_UP;
      case 300:
        return DeliveryStatus.IN_TRANSIT;
      case 500:
        return DeliveryStatus.OUT_FOR_DELIVERY;
      case 501:
        return DeliveryStatus.DELIVERED;
      case 505:
        return DeliveryStatus.FAILED;
      case 107:
        return DeliveryStatus.CANCELLED;
      default:
        return DeliveryStatus.IN_TRANSIT;
    }
  }

  private mapLogStatus(statusName: string): DeliveryStatus {
    if (statusName.includes('bưu gửi')) return DeliveryStatus.PICKED_UP;
    if (statusName.includes('trung chuyển')) return DeliveryStatus.IN_TRANSIT;
    if (statusName.includes('thành công')) return DeliveryStatus.DELIVERED;
    return DeliveryStatus.PENDING;
  }
}

