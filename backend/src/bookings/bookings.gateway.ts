import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true })
export class BookingsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  
  private userSockets = new Map<number, string>(); // userId -> socketId

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId;
    if (userId) {
      this.userSockets.set(Number(userId), client.id);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.query.userId;
    if (userId) {
      this.userSockets.delete(Number(userId));
    }
  }

  notifyOwnerNewBooking(ownerId: number, bookingDetails: any) {
    const socketId = this.userSockets.get(ownerId);
    if (socketId) {
      this.server.to(socketId).emit('new-booking', bookingDetails);
    }
  }

  notifyCustomerBookingConfirmed(customerId: number, bookingDetails: any) {
    const socketId = this.userSockets.get(customerId);
    if (socketId) {
      this.server.to(socketId).emit('booking-confirmed', bookingDetails);
    }
  }
}
