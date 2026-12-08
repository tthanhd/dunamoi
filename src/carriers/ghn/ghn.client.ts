/**
 * GhnApiClient (Adaptee)
 * Đại diện cho SDK hoặc HTTP Client gọi trực tiếp tới API GHN (Giao Hàng Nhanh).
 * API của GHN có format dữ liệu và quy ước đặt tên riêng (snake_case, district_id...).
 */
export interface GhnFeePayload {
  from_district_name: string;
  to_district_name: string;
  weight: number; // gram
  insurance_value?: number;
}

export interface GhnFeeResult {
  code: number;
  message: string;
  data: {
    total: number;
    service_fee: number;
    insurance_fee: number;
    expected_delivery_time: string; // ISO String
  };
}

export interface GhnCreateOrderPayload {
  client_order_code: string;
  from_name: string;
  from_phone: string;
  from_address: string;
  to_name: string;
  to_phone: string;
  to_address: string;
  weight: number; // gram
  cod_amount: number;
  note: string;
  items: Array<{ name: string; quantity: number; price: number }>;
}

export interface GhnCreateOrderResult {
  code: number;
  data: {
    order_code: string;
    total_fee: number;
    expected_delivery_time: string;
  };
}

export interface GhnTrackingResult {
  code: number;
  data: {
    order_code: string;
    status: 'ready_to_pick' | 'picking' | 'delivering' | 'delivered' | 'cancel';
    current_warehouse: string;
    leadtime: string;
    logs: Array<{ status: string; updated_date: string; location: string }>;
  };
}

export class GhnApiClient {
  private apiToken: string;

  constructor(apiToken: string = 'GHN_DEFAULT_API_TOKEN') {
    this.apiToken = apiToken;
  }

  public async getShippingFee(payload: GhnFeePayload): Promise<GhnFeeResult> {
    // Giả lập gọi HTTP POST https://online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/fee
    const baseFee = 22000;
    const weightFee = Math.ceil(payload.weight / 500) * 5000;
    const total = baseFee + weightFee;

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 2);

    return {
      code: 200,
      message: 'Success',
      data: {
        total,
        service_fee: total,
        insurance_fee: 0,
        expected_delivery_time: deliveryDate.toISOString(),
      },
    };
  }

  public async createOrder(payload: GhnCreateOrderPayload): Promise<GhnCreateOrderResult> {
    // Giả lập gọi HTTP POST https://online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/create
    const orderCode = 'GHN' + Math.floor(100000 + Math.random() * 900000);
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 2);

    return {
      code: 200,
      data: {
        order_code: orderCode,
        total_fee: 32000,
        expected_delivery_time: deliveryDate.toISOString(),
      },
    };
  }

  public async getOrderDetail(orderCode: string): Promise<GhnTrackingResult> {
    // Giả lập gọi HTTP POST https://online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/detail
    const now = new Date();
    return {
      code: 200,
      data: {
        order_code: orderCode,
        status: 'delivering',
        current_warehouse: 'Kho GHN Tân Bình - TP.HCM',
        leadtime: now.toISOString(),
        logs: [
          { status: 'ready_to_pick', updated_date: new Date(Date.now() - 86400000).toISOString(), location: 'Kho gửi' },
          { status: 'picking', updated_date: new Date(Date.now() - 43200000).toISOString(), location: 'Bưu tá đã lấy' },
          { status: 'delivering', updated_date: now.toISOString(), location: 'Kho GHN Tân Bình' },
        ],
      },
    };
  }
}

