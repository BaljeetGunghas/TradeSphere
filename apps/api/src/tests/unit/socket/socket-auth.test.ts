import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Socket } from 'socket.io';
import { socketAuthMiddleware } from '../../../socket/middlewares/socket-auth.middleware.js';
import { JWTService } from '../../../utils/jwt.js';

vi.mock('../../../utils/jwt.js');

describe('Socket Auth Middleware', () => {
  let mockSocket: Partial<Socket>;
  let nextFn: any;

  beforeEach(() => {
    mockSocket = {
      id: 'test-socket-id',
      handshake: {
        auth: {},
        headers: {},
      },
    };
    nextFn = vi.fn();
  });

  it('should authenticate with valid token from auth', () => {
    const payload = {
      id: 'user-1',
      email: 'user@test.com',
      role: 'CLIENT',
      tenantId: 'tenant-1',
      sessionId: 'session-1',
    };

    mockSocket.handshake!.auth!.token = 'valid-token';

    vi.spyOn(JWTService, 'verifyAccessToken').mockReturnValue(payload as any);

    socketAuthMiddleware(mockSocket as Socket, nextFn);

    expect((mockSocket as any).userId).toBe(payload.id);
    expect((mockSocket as any).email).toBe(payload.email);
    expect((mockSocket as any).role).toBe(payload.role);
    expect((mockSocket as any).tenantId).toBe(payload.tenantId);
    expect(nextFn).toHaveBeenCalled();
  });

  it('should authenticate with valid token from authorization header', () => {
    const payload = {
      id: 'user-1',
      email: 'user@test.com',
      role: 'CLIENT',
      tenantId: 'tenant-1',
      sessionId: 'session-1',
    };

    mockSocket.handshake!.headers!.authorization = 'Bearer valid-token';

    vi.spyOn(JWTService, 'verifyAccessToken').mockReturnValue(payload as any);

    socketAuthMiddleware(mockSocket as Socket, nextFn);

    expect((mockSocket as any).userId).toBe(payload.id);
    expect(nextFn).toHaveBeenCalled();
  });

  it('should reject when no token provided', () => {
    socketAuthMiddleware(mockSocket as Socket, nextFn);

    expect(nextFn).toHaveBeenCalledWith(expect.any(Error));
  });

  it('should reject with expired token', () => {
    mockSocket.handshake!.auth!.token = 'expired-token';

    vi.spyOn(JWTService, 'verifyAccessToken').mockImplementation(() => {
      throw new Error('ACCESS_TOKEN_EXPIRED');
    });

    socketAuthMiddleware(mockSocket as Socket, nextFn);

    expect(nextFn).toHaveBeenCalledWith(expect.any(Error));
  });

  it('should reject with invalid token', () => {
    mockSocket.handshake!.auth!.token = 'invalid-token';

    vi.spyOn(JWTService, 'verifyAccessToken').mockImplementation(() => {
      throw new Error('INVALID_ACCESS_TOKEN');
    });

    socketAuthMiddleware(mockSocket as Socket, nextFn);

    expect(nextFn).toHaveBeenCalledWith(expect.any(Error));
  });
});
