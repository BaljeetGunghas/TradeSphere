import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Socket } from 'socket.io';
import { SocketRooms } from '../../../socket/rooms/socket-rooms.js';

describe('Socket Rooms', () => {
  let mockSocket: Partial<Socket>;

  beforeEach(() => {
    mockSocket = {
      id: 'test-socket-id',
      join: vi.fn(),
      leave: vi.fn(),
    };
  });

  describe('Room name generation', () => {
    it('should generate correct user room name', () => {
      const room = SocketRooms.getUserRoom('user-1');
      expect(room).toBe('user:user-1');
    });

    it('should generate correct tenant room name', () => {
      const room = SocketRooms.getTenantRoom('tenant-1');
      expect(room).toBe('tenant:tenant-1');
    });

    it('should generate correct portfolio room name', () => {
      const room = SocketRooms.getPortfolioRoom('portfolio-1');
      expect(room).toBe('portfolio:portfolio-1');
    });

    it('should generate correct orders room name', () => {
      const room = SocketRooms.getOrdersRoom('client-1');
      expect(room).toBe('orders:client-1');
    });

    it('should generate correct market room name', () => {
      const room = SocketRooms.getMarketRoom('NSE', 'INFY');
      expect(room).toBe('market:NSE:INFY');
    });

    it('should generate correct leaderboard room name', () => {
      const room = SocketRooms.getLeaderboardRoom('PNL', 'DAILY');
      expect(room).toBe('leaderboard:PNL:DAILY');
    });
  });

  describe('Room join/leave operations', () => {
    it('should join user room', () => {
      SocketRooms.joinUserRoom(mockSocket as Socket, 'user-1');

      expect(mockSocket.join).toHaveBeenCalledWith('user:user-1');
    });

    it('should leave user room', () => {
      SocketRooms.leaveUserRoom(mockSocket as Socket, 'user-1');

      expect(mockSocket.leave).toHaveBeenCalledWith('user:user-1');
    });

    it('should join tenant room', () => {
      SocketRooms.joinTenantRoom(mockSocket as Socket, 'tenant-1');

      expect(mockSocket.join).toHaveBeenCalledWith('tenant:tenant-1');
    });

    it('should join portfolio room', () => {
      SocketRooms.joinPortfolioRoom(mockSocket as Socket, 'portfolio-1');

      expect(mockSocket.join).toHaveBeenCalledWith('portfolio:portfolio-1');
    });

    it('should join market room', () => {
      SocketRooms.joinMarketRoom(mockSocket as Socket, 'NSE', 'INFY');

      expect(mockSocket.join).toHaveBeenCalledWith('market:NSE:INFY');
    });
  });
});
