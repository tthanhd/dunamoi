/**
 * NinjaVanApiClient (Adaptee)
 * Đại diện cho đơn vị vận chuyển mới thứ 3 được mở rộng.
 */
export class NinjaVanApiClient {
  public async estimateCost(params: { fromZip: string; toZip: string; weightKg: number }): Promise<{ cost: number; days: number }> {
    return {
      cost: 26000 + params.weightKg * 4000,
      days: 3,
    };
  }

  public async createConsignment(orderData: any): Promise<{ tracking_id: string; price: number }> {
    const trackingId = 'NINJA-' + Math.floor(100000 + Math.random() * 900000);
    return {
      tracking_id: trackingId,
      price: 29000,
    };
  }

  public async getTrackingUpdates(trackingId: string): Promise<{ state: string; point: string }> {
    return {
      state: 'On Vehicle for Delivery',
      point: 'Ninja Van Hub Thu Duc',
    };
  }
}

