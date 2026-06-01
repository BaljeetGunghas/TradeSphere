export { SocketServer, createSocketServer } from './socket.server.js';
export { SocketRooms } from './rooms/socket-rooms.js';
export { SocketEvents } from './events/socket-events.js';
export { SocketBroadcaster, getSocketBroadcaster } from './utils/socket-broadcast.js';
export {
  socketAuthMiddleware,
  optionalSocketAuthMiddleware,
} from './middlewares/socket-auth.middleware.js';
export {
  socketErrorHandler,
  emitSocketError,
} from './middlewares/socket-error.middleware.js';
export {
  checkSocketRole,
  checkSocketTenantAccess,
  checkSocketOwnership,
} from './middlewares/socket-rbac.middleware.js';
export {
  createRedisAdapter,
  createRedisClients,
  disconnectRedisClients,
  getRedisHealth,
} from './adapters/redis-adapter.js';
export { setupNamespaces } from './namespaces/index.js';
