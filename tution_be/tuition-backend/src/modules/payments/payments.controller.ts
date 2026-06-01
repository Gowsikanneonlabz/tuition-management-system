import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, UpdatePaymentDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { PaginationDto } from '../../common/dto/pagination.dto';

/**
 * Payments Controller (Skeleton)
 */
@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post()
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async create(@Body() createPaymentDto: CreatePaymentDto): Promise<any> {
    return this.paymentsService.create(createPaymentDto);
  }

  @Get()
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async findAll(@Query() paginationDto: PaginationDto): Promise<any> {
    return this.paymentsService.findAll(paginationDto);
  }

  @Get(':id')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER, ROLE_ENUM.STUDENT)
  async findById(@Param('id') id: string): Promise<any> {
    return this.paymentsService.findById(id);
  }

  @Put(':id')
  @Roles(ROLE_ENUM.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
  ): Promise<any> {
    return this.paymentsService.update(id, updatePaymentDto);
  }

  @Delete(':id')
  @Roles(ROLE_ENUM.ADMIN)
  async delete(@Param('id') id: string): Promise<any> {
    return this.paymentsService.delete(id);
  }

  @Post(':id/process')
  @Roles(ROLE_ENUM.ADMIN)
  async processPayment(@Param('id') id: string): Promise<any> {
    return this.paymentsService.processPayment(id);
  }

  @Get(':id/receipt')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER, ROLE_ENUM.STUDENT)
  async generateReceipt(@Param('id') id: string): Promise<any> {
    return this.paymentsService.generateReceipt(id);
  }
}
