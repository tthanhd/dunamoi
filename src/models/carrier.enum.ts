export enum CarrierType {
  GHN = 'GHN',
  VIETTEL_POST = 'VIETTEL_POST',
  NINJA_VAN = 'NINJA_VAN',
  JT_EXPRESS = 'JT_EXPRESS',
}

export enum DeliveryStatus {
  PENDING = 'PENDING',                     // Chờ lấy hàng
  PICKED_UP = 'PICKED_UP',                 // Đã lấy hàng
  IN_TRANSIT = 'IN_TRANSIT',               // Đang trung chuyển
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',   // Đang giao hàng
  DELIVERED = 'DELIVERED',                 // Giao thành công
  FAILED = 'FAILED',                       // Giao thất bại
  CANCELLED = 'CANCELLED',                 // Đã hủy
}

