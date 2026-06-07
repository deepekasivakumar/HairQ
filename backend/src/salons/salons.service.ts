import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Salon } from './entities/salon.entity';
import { SalonSlot } from './entities/salon-slot.entity';

@Injectable()
export class SalonsService {
  constructor(
    @InjectRepository(Salon)
    private salonRepository: Repository<Salon>,
    @InjectRepository(SalonSlot)
    private slotRepository: Repository<SalonSlot>,
  ) {}

  async createSalon(ownerId: number, salonData: Partial<Salon>): Promise<Salon> {
    const salon = this.salonRepository.create({
      ...salonData,
      owner_id: ownerId,
    });
    return this.salonRepository.save(salon);
  }

  async getMySalons(ownerId: number): Promise<Salon[]> {
    return this.salonRepository.find({ where: { owner_id: ownerId } });
  }

  async createSlot(salonId: number, slotData: Partial<SalonSlot>): Promise<SalonSlot> {
    const slot = this.slotRepository.create({
      ...slotData,
      salon_id: salonId,
    });
    return this.slotRepository.save(slot);
  }

  async getAvailableSlots(salonId: number, date: string): Promise<SalonSlot[]> {
    return this.slotRepository.createQueryBuilder('slot')
      .where('slot.salon_id = :salonId', { salonId })
      .andWhere('slot.date = :date', { date })
      .andWhere('slot.status = :status', { status: 'AVAILABLE' })
      .andWhere('slot.booked_count < slot.capacity')
      .getMany();
  }

  async getNearbySalons(lat: number, lng: number, radiusKm: number = 10): Promise<any[]> {
    // Haversine formula
    const salons = await this.salonRepository.find();
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    return salons
      .map(salon => {
        const dLat = (salon.latitude - lat) * Math.PI / 180;
        const dLon = (salon.longitude - lng) * Math.PI / 180;
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(lat * Math.PI / 180) * Math.cos(salon.latitude * Math.PI / 180) * 
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = 6371 * c; // Distance in km

        // Calculate if open
        const [openH, openM] = salon.opening_time.split(':').map(Number);
        const [closeH, closeM] = salon.closing_time.split(':').map(Number);
        const openMinutes = openH * 60 + openM;
        const closeMinutes = closeH * 60 + closeM;
        
        const isOpen = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;

        return {
          ...salon,
          distance,
          isOpen,
        };
      })
      .filter(s => s.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
  }

  async getSalonById(id: number): Promise<Salon> {
    const salon = await this.salonRepository.findOne({ where: { id } });
    if (!salon) throw new NotFoundException('Salon not found');
    return salon;
  }
}
