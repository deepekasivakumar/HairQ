import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { Booking } from './entities/booking.entity';
import { SalonSlot } from '../salons/entities/salon-slot.entity';
import { BookingsGateway } from './bookings.gateway';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, SalonSlot])],
  controllers: [BookingsController],
  providers: [BookingsService, BookingsGateway],
})
export class BookingsModule {}
