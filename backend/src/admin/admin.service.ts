import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Salon } from '../salons/entities/salon.entity';
import { Booking } from '../bookings/entities/booking.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Salon)
    private salonsRepository: Repository<Salon>,
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
  ) {}

  async getStats() {
    const totalUsers = await this.usersRepository.count();
    const totalSalons = await this.salonsRepository.count();
    const totalBookings = await this.bookingsRepository.count();

    return {
      totalUsers,
      totalSalons,
      totalBookings,
    };
  }
}
