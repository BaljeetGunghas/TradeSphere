import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Socket } from 'socket.io';
import { SocketEvents } from '../../../socket/events/socket-events.js';

describe('Socket Events', () => {
  let mockSocket: Partial<Socket>;

  beforeEach(() => {
    mockSocket = {
      id: 'test-socket-id',
      on: vi.fn(),
      off: vi.fn(),
      emit: vi.fn(),
      removeAllListeners: vi.fn(),
    };
  });

  describe('Event constants', () => {
    it('should have correct event names defined', () => {
      expect(SocketEvents.EVENTS.CONNECT).toBe('connect');
      expect(SocketEvents.EVENTS.DISCONNECT).toBe('disconnect');
      expect(SocketEvents.EVENTS.ERROR).toBe('error');
    });

    it('should have market event names', () => {
      expect(SocketEvents.EVENTS.MARKET_SUBSCRIBE).toBe('market:subscribe');
      expect(SocketEvents.EVENTS.MARKET_PRICE_UPDATE).toBe('market:priceUpdate');
    });

    it('should have trading event names', () => {
      expect(SocketEvents.EVENTS.TRADING_ORDER_UPDATE).toBe('trading:orderUpdate');
      expect(SocketEvents.EVENTS.TRADING_EXECUTION_UPDATE).toBe('trading:executionUpdate');
    });
  });

  describe('Event handling', () => {
    it('should register event listener', () => {
      const handler = vi.fn();
      SocketEvents.on(mockSocket as Socket, 'test:event', handler);

      expect(mockSocket.on).toHaveBeenCalledWith('test:event', handler);
    });

    it('should remove event listener', () => {
      const handler = vi.fn();
      SocketEvents.off(mockSocket as Socket, 'test:event', handler);

      expect(mockSocket.off).toHaveBeenCalledWith('test:event', handler);
    });

    it('should emit event', () => {
      SocketEvents.emit(mockSocket as Socket, 'test:event', { data: 'test' });

      expect(mockSocket.emit).toHaveBeenCalledWith('test:event', { data: 'test' });
    });

    it('should remove all listeners', () => {
      SocketEvents.removeAllListeners(mockSocket as Socket);

      expect(mockSocket.removeAllListeners).toHaveBeenCalled();
    });
  });

  describe('Lifecycle handling', () => {
    it('should handle disconnect', () => {
      const handler = vi.fn();
      SocketEvents.handleDisconnect(mockSocket as Socket, handler);

      expect(mockSocket.on).toHaveBeenCalledWith('disconnect', expect.any(Function));
    });

    it('should handle error', () => {
      const handler = vi.fn();
      SocketEvents.handleError(mockSocket as Socket, handler);

      expect(mockSocket.on).toHaveBeenCalledWith('error', expect.any(Function));
    });

    it('should handle ping', () => {
      SocketEvents.handlePing(mockSocket as Socket);

      expect(mockSocket.on).toHaveBeenCalledWith(SocketEvents.EVENTS.PING, expect.any(Function));
    });
  });
});
