import Order, { IOrder } from '../models/Order.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('OrderRepository');

export default class OrderRepository {
  static async create(data: Partial<IOrder>): Promise<IOrder> {
    try {
      return await Order.create(data);
    } catch (error) {
      logger.error('Failed to create order', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IOrder | null> {
    try {
      return await Order.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find order', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IOrder[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Order.find({ clientId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Order.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find orders by client', error);
      throw error;
    }
  }

  static async findByStatus(status: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IOrder[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Order.find({ status, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Order.countDocuments({ status, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find orders by status', error);
      throw error;
    }
  }

  static async findActiveByClient(clientId: string, tenantId: string): Promise<IOrder[]> {
    try {
      return await Order.find({
        clientId,
        tenantId,
        status: { $in: ['PENDING', 'ACCEPTED', 'PARTIALLY_FILLED'] },
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find active orders', error);
      throw error;
    }
  }

  static async findBySymbol(symbol: string, exchange: string, tenantId: string): Promise<IOrder[]> {
    try {
      return await Order.find({
        symbol,
        exchange,
        tenantId,
        status: { $in: ['PENDING', 'ACCEPTED', 'PARTIALLY_FILLED'] },
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find orders by symbol', error);
      throw error;
    }
  }

  static async findByBrokerReference(brokerRef: string, tenantId: string): Promise<IOrder | null> {
    try {
      return await Order.findOne({ brokerReference: brokerRef, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find order by broker reference', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IOrder>): Promise<IOrder | null> {
    try {
      return await Order.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update order', error);
      throw error;
    }
  }

  static async updateStatus(id: string, tenantId: string, status: string): Promise<IOrder | null> {
    try {
      return await Order.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { status, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update order status', error);
      throw error;
    }
  }

  static async updateFill(id: string, tenantId: string, filledQty: number, avgPrice: number): Promise<IOrder | null> {
    try {
      const order = await Order.findOne({ _id: id, tenantId, deletedAt: null });
      if (!order) return null;

      const totalValue = filledQty * avgPrice;
      const newStatus = filledQty >= order.quantity ? 'EXECUTED' : 'PARTIALLY_FILLED';

      return await Order.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          filledQuantity: filledQty,
          averageExecutionPrice: avgPrice,
          totalValue,
          status: newStatus,
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update order fill', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IOrder | null> {
    try {
      return await Order.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), status: 'CANCELLED', updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete order', error);
      throw error;
    }
  }

  static async findExpiredOrders(tenantId: string): Promise<IOrder[]> {
    try {
      return await Order.find({
        tenantId,
        expiryDate: { $lt: new Date() },
        status: { $in: ['PENDING', 'ACCEPTED', 'PARTIALLY_FILLED'] },
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find expired orders', error);
      throw error;
    }
  }

  static async findParentOrders(parentOrderId: string, tenantId: string): Promise<IOrder[]> {
    try {
      return await Order.find({
        parentOrderId,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find child orders', error);
      throw error;
    }
  }

  static async bulkCreate(orders: Partial<IOrder>[]): Promise<IOrder[]> {
    try {
      return await Order.insertMany(orders);
    } catch (error) {
      logger.error('Failed to bulk create orders', error);
      throw error;
    }
  }

  static async countByStatus(clientId: string, tenantId: string): Promise<Record<string, number>> {
    try {
      const result = await Order.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]);

      const counts: Record<string, number> = {};
      result.forEach(r => {
        counts[r._id] = r.count;
      });
      return counts;
    } catch (error) {
      logger.error('Failed to count orders by status', error);
      throw error;
    }
  }

  static async findTodayOrders(clientId: string, tenantId: string): Promise<IOrder[]> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return await Order.find({
        clientId,
        tenantId,
        createdAt: { $gte: today },
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find today orders', error);
      throw error;
    }
  }

  static async findOrdersInRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<IOrder[]> {
    try {
      return await Order.find({
        clientId,
        tenantId,
        createdAt: { $gte: startDate, $lte: endDate },
        deletedAt: null,
      }).sort({ createdAt: -1 });
    } catch (error) {
      logger.error('Failed to find orders in range', error);
      throw error;
    }
  }
}
