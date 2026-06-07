import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Salon } from './salon.entity';
import { Booking } from '../../bookings/entities/booking.entity';

@Entity('salon_slots')
export class SalonSlot {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  salon_id: number;

  @ManyToOne(() => Salon, salon => salon.slots)
  @JoinColumn({ name: 'salon_id' })
  salon: Salon;

  @Column({ type: 'date' })
  date: string;

  @Column()
  start_time: string;

  @Column()
  end_time: string;

  @Column()
  capacity: number;

  @Column({ default: 0 })
  booked_count: number;

  @Column({ default: 'AVAILABLE' })
  status: string;

  @OneToMany(() => Booking, booking => booking.slot)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
