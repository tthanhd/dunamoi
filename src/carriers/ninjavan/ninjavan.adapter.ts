import { IShippingCarrier } from '../carrier.interface';
import { CarrierType, DeliveryStatus } from '../../models/carrier.enum';
import {
  FeeRequest,
  FeeResponse,
  OrderRequest,
  OrderResponse,
  TrackingResponse,
} from '../../models/dto';
import { NinjaVanApiClient } from './ninjavan.client';

export class NinjaVanAdapter implements IShippingCarrier {
  private client: NinjaVanApiClient;

  constructor(client?: NinjaVanApiClient) {
    this.client = client || new NinjaVanApiClient();
  }

  public getCarrierType(): CarrierType {
    return CarrierType.NINJA_VAN;
  }

  public async calculateFee(request: FeeRequest): Promise<FeeResponse> {
    const res = await this.client.estimateCost({
      fromZip: request.fromAddress.province,
      toZip: request.toAddress.province,
      weightKg: request.weightInKg,
    });

    const estDate = new Date();
    estDate.setDate(estDate.getDate() + res.days);

    return {
      carrierType: CarrierType.NINJA_VAN,
      carrierName: 'Ninja Van',
      serviceType: 'Ninja Standard',
      totalFee: res.cost,
      estimatedDeliveryDate: estDate,
    };
  }

  public async createOrder(request: OrderRequest): Promise<OrderResponse> {
    const res = await this.client.createConsignment({
      shipper_ref_no: request.internalOrderId,
      recipient: request.receiver,
      weight: request.weightInKg,
    });

    return {
      carrierType: CarrierType.NINJA_VAN,
      internalOrderId: request.internalOrderId,
      carrierOrderId: res.tracking_id,
      trackingCode: res.tracking_id,
      status: DeliveryStatus.PENDING,
      fee: res.price,
      printLabelUrl: `https://ninjavan.co/print/${res.tracking_id}`,
      createdAt: new Date(),
    };
  }

  public async trackOrder(trackingCode: string): Promise<TrackingResponse> {
    const res = await this.client.getTrackingUpdates(trackingCode);

    return {
      trackingCode,
      carrierType: CarrierType.NINJA_VAN,
      status: DeliveryStatus.OUT_FOR_DELIVERY,
      currentLocation: res.point,
      history: [
        {
          timestamp: new Date(),
          status: DeliveryStatus.OUT_FOR_DELIVERY,
          rawStatusDescription: res.state,
          location: res.point,
        },
      ],
    };
  }
}

