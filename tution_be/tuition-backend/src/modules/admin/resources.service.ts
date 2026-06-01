import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import mongoose from 'mongoose';

interface ListOptions {
  page?: number;
  limit?: number;
  sort?: string;
  q?: string;
  filter?: any;
}

/**
 * Generic service for admin CRUD across dynamic resources.
 * Uses mongoose models by name (Student, Teacher, Course, etc.).
 */
@Injectable()
export class ResourcesService {
  private allowedResources = new Set([
    'students',
    'teachers',
    'courses',
    'subjects',
    'modules',
    'attendance_records',
    'exams',
    'payments',
    'timetable_entries',
    'announcements',
  ]);

  private mapResourceToModelName(resource: string) {
    // common plural -> model mapping
    const map = {
      students: 'Student',
      teachers: 'Teacher',
      courses: 'Course',
      subjects: 'Subject',
      modules: 'Module',
      attendance_records: 'AttendanceRecord',
      attendance: 'AttendanceRecord',
      exams: 'Exam',
      payments: 'Payment',
      timetable_entries: 'TimetableEntry',
      timetable: 'TimetableEntry',
      announcements: 'Announcement',
    } as Record<string, string>;

    return map[resource] || null;
  }

  private getModel(resource: string) {
    const modelName = this.mapResourceToModelName(resource);
    if (!modelName) throw new BadRequestException('Unsupported resource');

    if (!mongoose.models[modelName]) {
      throw new NotFoundException(`Model ${modelName} not registered`);
    }

    return mongoose.model(modelName);
  }

  async create(resource: string, payload: any) {
    const Model = this.getModel(resource);
    const doc = await Model.create(payload);
    return doc.toObject();
  }

  async findAll(resource: string, opts: ListOptions = {}) {
    const Model = this.getModel(resource);
    const page = Math.max(1, opts.page || 1);
    const limit = Math.min(100, opts.limit || 20);
    const skip = (page - 1) * limit;

    const query: any = {};

    if (opts.filter) {
      if (typeof opts.filter === 'string') {
        try {
          Object.assign(query, JSON.parse(opts.filter));
        } catch (e) {
          // ignore invalid JSON
        }
      } else {
        Object.assign(query, opts.filter);
      }
    }

    if (opts.q) {
      const q = opts.q;
      // build a flexible OR regex across common text fields if they exist in schema
      const paths = Object.keys(Model.schema.paths);
      const textFields = ['name', 'title', 'email', 'firstName', 'lastName', 'code'];
      const or: any[] = [];
      for (const f of textFields) {
        if (paths.includes(f)) {
          or.push({ [f]: { $regex: q, $options: 'i' } });
        }
      }
      if (or.length) query.$or = or;
    }

    const sort = opts.sort ? this.parseSort(opts.sort) : { createdAt: -1 };

    const [data, total] = await Promise.all([
      Model.find(query).sort(sort as any).skip(skip).limit(limit).lean().exec(),
      Model.countDocuments(query).exec(),
    ]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  private parseSort(sortStr: string) {
    // e.g. createdAt:desc or -createdAt
    if (!sortStr) return { createdAt: -1 };
    if (sortStr.startsWith('-')) return { [sortStr.substring(1)]: -1 };
    if (sortStr.includes(':')) {
      const [field, dir] = sortStr.split(':');
      return { [field]: dir === 'asc' ? 1 : -1 };
    }
    return { [sortStr]: 1 };
  }

  async findById(resource: string, id: string) {
    const Model = this.getModel(resource);
    const doc = await Model.findById(id).lean().exec();
    if (!doc) throw new NotFoundException('Not found');
    return doc;
  }

  async update(resource: string, id: string, payload: any) {
    const Model = this.getModel(resource);
    const doc = await Model.findByIdAndUpdate(id, payload, { new: true }).lean().exec();
    if (!doc) throw new NotFoundException('Not found');
    return doc;
  }

  async remove(resource: string, id: string) {
    const Model = this.getModel(resource);
    const doc = await Model.findByIdAndDelete(id).lean().exec();
    if (!doc) throw new NotFoundException('Not found');
    return { success: true };
  }
}
