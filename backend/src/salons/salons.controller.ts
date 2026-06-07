import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { SalonsService } from './salons.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('salons')
export class SalonsController {
  constructor(private readonly salonsService: SalonsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SALON_OWNER)
  @Post()
  async createSalon(@Request() req, @Body() salonData: any) {
    return this.salonsService.createSalon(req.user.id, salonData);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SALON_OWNER)
  @Get('my-salons')
  async getMySalons(@Request() req) {
    return this.salonsService.getMySalons(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SALON_OWNER)
  @Post(':id/slots')
  async createSlot(@Param('id') id: string, @Body() slotData: any) {
    return this.salonsService.createSlot(+id, slotData);
  }

  @Get('nearby')
  async getNearbySalons(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
  ) {
    return this.salonsService.getNearbySalons(parseFloat(lat), parseFloat(lng));
  }

  @Get(':id/slots')
  async getAvailableSlots(
    @Param('id') id: string,
    @Query('date') date: string,
  ) {
    return this.salonsService.getAvailableSlots(+id, date);
  }

  @Get(':id')
  async getSalon(@Param('id') id: string) {
    return this.salonsService.getSalonById(+id);
  }
}
