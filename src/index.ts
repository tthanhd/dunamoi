import { ShippingManager } from './services/shipping.manager';
import { CarrierType } from './models/carrier.enum';
import { FeeRequest, OrderRequest } from './models/dto';

async function main() {
  console.log('================================================================');
  console.log('🚀 KHỞI ĐỘNG HỆ THỐNG QUẢN LÝ ĐƠN VỊ VẬN CHUYỂN (3PL MANAGER)');
  console.log('================================================================\n');

  const shippingManager = new ShippingManager();

  // Dữ liệu mẫu địa chỉ và đơn hàng
  const senderAddress = {
    fullName: 'Nguyễn Văn Gửi',
    phone: '0901234567',
    street: '123 Đường Lê Lợi',
    ward: 'Phường Bến Nghé',
    district: 'Quận 1',
    province: 'Hồ Chí Minh',
  };

  const receiverAddress = {
    fullName: 'Trần Thị Nhận',
    phone: '0987654321',
    street: '456 Phố Bà Triệu',
    ward: 'Phường Hàng Bài',
    district: 'Quận Hoàn Kiếm',
    province: 'Hà Nội',
  };

  // ============================================================================
  // HÀNH VI 1: TÍNH PHÍ VẬN CHUYỂN & SO SÁNH GIÁ CÁC ĐƠN VỊ
  // ============================================================================
  console.log('📍 [HÀNH VI 1] - TÍNH PHÍ VẬN CHUYỂN & SO SÁNH CÁC HÃNG:');
  const feeRequest: FeeRequest = {
    fromAddress: senderAddress,
    toAddress: receiverAddress,
    weightInKg: 1.5, // 1.5 kg
    insuranceValue: 500000,
  };

  const feeComparison = await shippingManager.compareAllFees(feeRequest);
  console.table(
    feeComparison.map((f) => ({
      'Đơn vị vận chuyển': f.carrierName,
      'Gói cước': f.serviceType,
      'Tổng cước (VNĐ)': f.totalFee.toLocaleString('vi-VN') + ' đ',
      'Dự kiến giao': f.estimatedDeliveryDate.toLocaleDateString('vi-VN'),
    }))
  );

  // ============================================================================
  // HÀNH VI 2: TẠO ĐƠN HÀNG MỚI (VÍ DỤ VỚI GIAO HÀNG NHANH - GHN)
  // ============================================================================
  console.log('\n📦 [HÀNH VI 2] - TẠO ĐƠN HÀNG MỚI (Chọn GHN):');
  const orderRequest: OrderRequest = {
    internalOrderId: 'DH-20261107-001',
    sender: senderAddress,
    receiver: receiverAddress,
    weightInKg: 1.5,
    codAmount: 250000,
    note: 'Cho khách xem hàng trước khi nhận',
    items: [
      { name: 'Áo thun thể thao', quantity: 2, weightInKg: 0.5, price: 100000 },
      { name: 'Quần short', quantity: 1, weightInKg: 0.5, price: 50000 },
    ],
  };

  const ghnOrder = await shippingManager.createOrder(CarrierType.GHN, orderRequest);
  console.log('✅ Đã tạo đơn thành công qua GHN:');
  console.log({
    'Mã đơn hệ thống': ghnOrder.internalOrderId,
    'Mã vận đơn (Tracking Code)': ghnOrder.trackingCode,
    'Trạng thái': ghnOrder.status,
    'Cước phí': ghnOrder.fee.toLocaleString('vi-VN') + ' đ',
    'In vận đơn tại': ghnOrder.printLabelUrl,
  });

  // Tạo thêm đơn hàng qua Viettel Post để kiểm chứng tính độc lập
  console.log('\n📦 [HÀNH VI 2.1] - TẠO ĐƠN HÀNG MỚI (Chọn Viettel Post):');
  const vtpOrder = await shippingManager.createOrder(CarrierType.VIETTEL_POST, {
    ...orderRequest,
    internalOrderId: 'DH-20261107-002',
  });
  console.log('✅ Đã tạo đơn thành công qua Viettel Post:');
  console.log({
    'Mã đơn hệ thống': vtpOrder.internalOrderId,
    'Mã vận đơn (Tracking Code)': vtpOrder.trackingCode,
    'Trạng thái': vtpOrder.status,
    'Cước phí': vtpOrder.fee.toLocaleString('vi-VN') + ' đ',
    'In vận đơn tại': vtpOrder.printLabelUrl,
  });

  // ============================================================================
  // HÀNH VI 3: TRA CỨU TRẠNG THÁI ĐƠN HÀNG
  // ============================================================================
  console.log(`\n🔍 [HÀNH VI 3] - TRA CỨU HÀNH TRÌNH ĐƠN HÀNG (${ghnOrder.trackingCode}):`);
  const trackingInfo = await shippingManager.trackOrder(CarrierType.GHN, ghnOrder.trackingCode);

  console.log(`- Đơn vị: ${trackingInfo.carrierType}`);
  console.log(`- Trạng thái hiện tại: [${trackingInfo.status}]`);
  console.log(`- Vị trí hiện tại: ${trackingInfo.currentLocation}`);
  console.log('- Lịch sử cập nhật:');
  console.table(
    trackingInfo.history.map((h) => ({
      'Thời gian': h.timestamp.toLocaleString('vi-VN'),
      'Mô tả từ hãng': h.rawStatusDescription,
      'Trạng thái chuẩn': h.status,
      'Bưu cục / Địa điểm': h.location,
    }))
  );
}

main().catch(console.error);

