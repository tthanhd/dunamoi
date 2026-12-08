import { CarrierType } from '../models/carrier.enum';
import { IShippingCarrier } from '../carriers/carrier.interface';
import { GhnAdapter } from '../carriers/ghn/ghn.adapter';
import { ViettelPostAdapter } from '../carriers/viettelpost/viettelpost.adapter';
import { NinjaVanAdapter } from '../carriers/ninjavan/ninjavan.adapter';

/**
 * CarrierFactory (kết hợp Registry Pattern):
 * Quản lý khởi tạo và cung cấp Adapter phù hợp theo loại đối tác vận chuyển.
 * Khi cần tích hợp hãng mới (J&T, GrabExpress...), chỉ cần gọi register()
 * mà không phải sửa code logic cốt lõi.
 */
export class CarrierFactory {
  private carriers: Map<CarrierType, IShippingCarrier> = new Map();

  constructor() {
    // Đăng ký mặc định các hãng ban đầu
    this.register(new GhnAdapter());
    this.register(new ViettelPostAdapter());
    this.register(new NinjaVanAdapter());
  }

  /**
   * Đăng ký một carrier adapter mới vào hệ thống
   */
  public register(carrier: IShippingCarrier): void {
    this.carriers.set(carrier.getCarrierType(), carrier);
  }

  /**
   * Lấy adapter tương ứng với CarrierType
   */
  public getCarrier(type: CarrierType): IShippingCarrier {
    const carrier = this.carriers.get(type);
    if (!carrier) {
      throw new Error(`Đơn vị vận chuyển [${type}] chưa được hỗ trợ hoặc đăng ký.`);
    }
    return carrier;
  }

  /**
   * Lấy danh sách tất cả các hãng đang có
   */
  public getAllCarriers(): IShippingCarrier[] {
    return Array.from(this.carriers.values());
  }
}

