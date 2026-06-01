import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Socket } from 'socket.io';
import {
  checkSocketRole,
  checkSocketTenantAccess,
  checkSocketOwnership,
} from '../../../socket/middlewares/socket-rbac.middleware.js';

describe('Socket RBAC Middleware', () => {
  let mockSocket: Partial<Socket>;
  let nextFn: any;

  beforeEach(() => {
    mockSocket = {
      id: 'test-socket-id',
      emit: vi.fn(),
    };
    nextFn = vi.fn();
  });

  describe('checkSocketRole', () => {
    it('should allow authenticated user with allowed role', () => {
      (mockSocket as any).role = 'CLIENT';

      const middleware = checkSocketRole(['CLIENT', 'ADMIN']);
      middleware(mockSocket as Socket, nextFn);

      expect(nextFn).toHaveBeenCalled();
    });

    it('should reject user with disallowed role', () => {
      (mockSocket as any).role = 'SUPPORT';

      const middleware = checkSocketRole(['CLIENT', 'ADMIN']);
      middleware(mockSocket as Socket, nextFn);

      expect(mockSocket.emit).toHaveBeenCalledWith('error', expect.any(Object));
    });

    it('should reject unauthenticated user', () => {
      (mockSocket as any).role = undefined;

      const middleware = checkSocketRole(['CLIENT']);
      middleware(mockSocket as Socket, nextFn);

      expect(mockSocket.emit).toHaveBeenCalledWith('error', expect.any(Object));
    });
  });

  describe('checkSocketTenantAccess', () => {
    it('should allow access when tenant matches', () => {
      (mockSocket as any).tenantId = 'tenant-1';

      const result = checkSocketTenantAccess(mockSocket as Socket, 'tenant-1');

      expect(result).toBe(true);
    });

    it('should deny access when tenant does not match', () => {
      (mockSocket as any).tenantId = 'tenant-1';

      const result = checkSocketTenantAccess(mockSocket as Socket, 'tenant-2');

      expect(result).toBe(false);
    });

    it('should deny access when tenant is not set', () => {
      (mockSocket as any).tenantId = undefined;

      const result = checkSocketTenantAccess(mockSocket as Socket, 'tenant-1');

      expect(result).toBe(false);
    });
  });

  describe('checkSocketOwnership', () => {
    it('should allow access when user is owner', () => {
      (mockSocket as any).userId = 'user-1';

      const result = checkSocketOwnership(mockSocket as Socket, 'user-1');

      expect(result).toBe(true);
    });

    it('should deny access when user is not owner', () => {
      (mockSocket as any).userId = 'user-1';

      const result = checkSocketOwnership(mockSocket as Socket, 'user-2');

      expect(result).toBe(false);
    });

    it('should deny access when user is not set', () => {
      (mockSocket as any).userId = undefined;

      const result = checkSocketOwnership(mockSocket as Socket, 'user-1');

      expect(result).toBe(false);
    });
  });
});
