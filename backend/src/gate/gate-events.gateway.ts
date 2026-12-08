import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import type { GateProcessResult } from './events/gate.events.js';

export type GateRealtimePayload = GateProcessResult & {
  emittedAt: string;
};

/**
 * Pushes live gate decisions to admin/web clients.
 * Why WebSocket (not polling): the panel should update the instant a camera fires.
 */
@WebSocketGateway({
  cors: { origin: '*' },
})
export class GateEventsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(GateEventsGateway.name);

  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /** Client event name from the curriculum: `gate.event` */
  emitGateEvent(result: GateProcessResult): void {
    const payload: GateRealtimePayload = {
      ...result,
      emittedAt: new Date().toISOString(),
    };
    this.server.emit('gate.event', payload);
  }
}
