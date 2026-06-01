import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, Req } from '@nestjs/common';
import { ResourcesService } from './resources.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { Request } from 'express';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(ROLE_ENUM.ADMIN)
export class ResourcesController {
  constructor(private resourcesService: ResourcesService) {}

  @Post(':resource')
  async create(@Param('resource') resource: string, @Body() body: any) {
    return this.resourcesService.create(resource, body);
  }

  @Get(':resource')
  async findAll(@Param('resource') resource: string, @Query() query: any) {
    const opts = {
      page: query.page ? parseInt(query.page, 10) : 1,
      limit: query.limit ? parseInt(query.limit, 10) : 20,
      sort: query.sort,
      q: query.q,
      filter: query.filter,
    };
    return this.resourcesService.findAll(resource, opts);
  }

  @Get(':resource/:id')
  async findById(@Param('resource') resource: string, @Param('id') id: string) {
    return this.resourcesService.findById(resource, id);
  }

  @Put(':resource/:id')
  async update(@Param('resource') resource: string, @Param('id') id: string, @Body() body: any) {
    return this.resourcesService.update(resource, id, body);
  }

  @Delete(':resource/:id')
  async remove(@Param('resource') resource: string, @Param('id') id: string) {
    return this.resourcesService.remove(resource, id);
  }
}
