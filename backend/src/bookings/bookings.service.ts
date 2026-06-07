import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { SalonSlot } from '../salons/entities/salon-slot.entity';
import { BookingsGateway } from './bookings.gateway';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(SalonSlot)
    private slotRepository: Repository<SalonSlot>,
    private bookingsGateway: BookingsGateway
  ) {}

  async createBooking(userId: number, salonId: number, slotId: number, date: string): Promise<Booking> {
    const slot = await this.slotRepository.findOne({ where: { id: slotId, salon_id: salonId }, relations: { salon: true } });
    if (!slot) {
      throw new BadRequestException('Slot not found');
    }

    if (slot.booked_count >= slot.capacity) {
      throw new BadRequestException('Slot is fully booked');
    }

    // Increment booked count
    slot.booked_count += 1;
    if (slot.booked_count >= slot.capacity) {
      slot.status = 'FULL';
    }
    await this.slotRepository.save(slot);

    // Create booking
    const booking = this.bookingRepository.create({
      user_id: userId,
      salon_id: salonId,
      slot_id: slotId,
      booking_date: date,
    });

    const savedBooking = await this.bookingRepository.save(booking);

    // Emit socket event to owner
    if (slot.salon && slot.salon.owner_id) {
      this.bookingsGateway.notifyOwnerNewBooking(slot.salon.owner_id, savedBooking);
    }

    return savedBooking;
  }

  async getMyBookings(userId: number): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { user_id: userId },
      relations: { salon: true, slot: true }
    });
  }

  async getSalonBookings(salonId: number): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { salon_id: salonId },
      relations: { user: true, slot: true }
    });
  }
}
