/**
 * ViettelPostApiClient (Adaptee)
 * Đại diện cho SDK / HTTP Client của Viettel Post.
 * Viettel Post thường dùng định dạng API với các trường tiếng Việt hoặc mã số trạng thái số (numeric code).
 */
export interface VtpFeePayload {
  PRODUCT_WEIGHT: number; // gram
  SENDER_PROVINCE: string;
  RECEIVER_PROVINCE: string;
  ORDER_SERVICE: string; // VCN (Chuyển phát nhanh), VTK (Tiết kiệm)...
}

export interface VtpFeeResult {
  status: number;
  message: string;
  data: {
    MONEY_TOTAL: number;
    MONEY_FEE: number;
    KPI_HT: number; // Số giờ giao hàng dự kiến
  };
}

export interface VtpCreateOrderPayload {
  ORDER_NUMBER: string;
  SENDER_FULLNAME: string;
  SENDER_PHONE: string;
  SENDER_ADDRESS: string;
  RECEIVER_FULLNAME: string;
  RECEIVER_PHONE: string;
  RECEIVER_ADDRESS: string;
  PRODUCT_WEIGHT: number;
  MONEY_COLLECTION: number; // Tiền COD
  ORDER_NOTE: string;
}

export interface VtpCreateOrderResult {
  status: number;
  message: string;
  data: {
    ORDER_NUMBER: string;
    MONEY_TOTAL: number;
  };
}

export interface VtpTrackingResult {
  status: number;
  data: {
    ORDER_NUMBER: string;
    ORDER_STATUS: number; // 100: Mới tạo, 200: Đã nhận bưu gửi, 300: Đang trung chuyển, 501: Giao thành công
    NOTE: string;
    CURRENT_POST_OFFICE: string;
    TRACKING_LOGS: Array<{ STATUS_NAME: string; DATE_TIME: string; POST_OFFICE_NAME: string }>;
  };
}

export class ViettelPostApiClient {
  private partnerToken: string;

  constructor(partnerToken: string = 'VTP_DEFAULT_TOKEN') {
    this.partnerToken = partnerToken;
  }

  public async tinhCuocVanChuyen(payload: VtpFeePayload): Promise<VtpFeeResult> {
    // Giả lập gọi API POST https://partner.viettelpost.vn/v2/order/getPrice
    const weightFee = Math.ceil(payload.PRODUCT_WEIGHT / 1000) * 8000;
    const total = 20000 + weightFee;

    return {
      status: 200,
      message: 'Tính cước thành công',
      data: {
        MONEY_TOTAL: total,
        MONEY_FEE: total,
        KPI_HT: 48, // 48 giờ
      },
    };
  }

  public async taoPhieuGui(payload: VtpCreateOrderPayload): Promise<VtpCreateOrderResult> {
    // Giả lập gọi API POST https://partner.viettelpost.vn/v2/order/createOrder
    const vtpTrackingCode = 'VTP' + Math.floor(100000000 + Math.random() * 900000000);

    return {
      status: 200,
      message: 'Tạo đơn thành công',
      data: {
        ORDER_NUMBER: vtpTrackingCode,
        MONEY_TOTAL: 28000,
      },
    };
  }

  public async theoDoiDonHang(orderNumber: string): Promise<VtpTrackingResult> {
    // Giả lập gọi API GET https://partner.viettelpost.vn/v2/order/getTracking
    const now = new Date();
    return {
      status: 200,
      data: {
        ORDER_NUMBER: orderNumber,
        ORDER_STATUS: 300, // Đang trung chuyển
        NOTE: 'Đang luân chuyển qua bưu cục trung tâm',
        CURRENT_POST_OFFICE: 'Bưu cục Viettel Post Cầu Giấy - Hà Nội',
        TRACKING_LOGS: [
          {
            STATUS_NAME: 'Đã tạo vận đơn trên hệ thống',
            DATE_TIME: new Date(Date.now() - 72000000).toISOString(),
            POST_OFFICE_NAME: 'Bưu cục gửi',
          },
          {
            STATUS_NAME: 'Bưu tá đã nhận bưu gửi',
            DATE_TIME: new Date(Date.now() - 36000000).toISOString(),
            POST_OFFICE_NAME: 'Bưu cục gửi',
          },
          {
            STATUS_NAME: 'Đang trung chuyển',
            DATE_TIME: now.toISOString(),
            POST_OFFICE_NAME: 'Bưu cục Viettel Post Cầu Giấy',
          },
        ],
      },
    };
  }
}

