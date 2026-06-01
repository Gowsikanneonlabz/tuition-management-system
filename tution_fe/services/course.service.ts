import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { CourseCreatePayload, CourseRecord, CourseUpdatePayload } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<CourseRecord, CourseCreatePayload, CourseUpdatePayload>("/courses");

export function getCourses(query?: ListQuery): Promise<PaginatedResponse<CourseRecord>> {
  return service.list(query);
}

export function createCourse(payload: CourseCreatePayload) {
  return service.create(payload);
}

export function updateCourse(id: string, payload: CourseUpdatePayload) {
  return service.update(id, payload);
}

export function deleteCourse(id: string) {
  return service.remove(id);
}