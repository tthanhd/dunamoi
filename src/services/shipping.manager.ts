import { CarrierType } from '../models/carrier.enum';
import {
  FeeRequest,
  FeeResponse,
  OrderRequest,
  OrderResponse,
  TrackingResponse,
} from '../models/dto';
import { CarrierFactory } from '../factory/carrier.factory';

/**
 * ShippingManager (Facade Service):
 * Điểm vào duy nhất cho hệ thống nghiệp vụ (Order Service, Checkout Service...)
 * để thực hiện 3 hành vi cơ bản của hệ thống vận chuyển.
 */
export class ShippingManager {
  private factory: CarrierFactory;

  constructor(factory?: CarrierFactory) {
    this.factory = factory || new CarrierFactory();
  }

  /**
   * 1. Tính phí vận chuyển của một hãng cụ thể
   */
  public async calculateFee(carrierType: CarrierType, request: FeeRequest): Promise<FeeResponse> {
    const carrier = this.factory.getCarrier(carrierType);
    return await carrier.calculateFee(request);
  }

  /**
   * Tính năng mở rộng: So sánh phí vận chuyển của tất cả các hãng có sẵn
   * giúp chọn ra phương án tối ưu nhất về chi phí hoặc thời gian.
   */
  public async compareAllFees(request: FeeRequest): Promise<FeeResponse[]> {
    const allCarriers = this.factory.getAllCarriers();
    const feePromises = allCarriers.map((carrier) =>
      carrier.calculateFee(request).catch((err) => {
        console.error(`Lỗi tính phí từ ${carrier.getCarrierType()}:`, err.message);
        return null;
      })
    );

    const results = await Promise.all(feePromises);
    const validResults = results.filter((r): r is FeeResponse => r !== null);

    // Sắp xếp theo giá từ rẻ nhất đến đắt nhất
    return validResults.sort((a, b) => a.totalFee - b.totalFee);
  }

  /**
   * 2. Tạo đơn hàng mới qua hãng vận chuyển được chọn
   */
  public async createOrder(carrierType: CarrierType, request: OrderRequest): Promise<OrderResponse> {
    const carrier = this.factory.getCarrier(carrierType);
    return await carrier.createOrder(request);
  }

  /**
   * 3. Tra cứu trạng thái đơn hàng theo mã vận đơn
   */
  public async trackOrder(carrierType: CarrierType, trackingCode: string): Promise<TrackingResponse> {
    const carrier = this.factory.getCarrier(carrierType);
    return await carrier.trackOrder(trackingCode);
  }
}

