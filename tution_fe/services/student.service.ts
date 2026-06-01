import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { StudentCreatePayload, StudentRecord, StudentUpdatePayload } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<StudentRecord, StudentCreatePayload, StudentUpdatePayload>("/students");

export function getStudents(query?: ListQuery): Promise<PaginatedResponse<StudentRecord>> {
  return service.list(query);
}

export function getStudent(id: string) {
  return service.getById(id);
}

export function createStudent(payload: StudentCreatePayload) {
  return service.create(payload);
}

export function updateStudent(id: string, payload: StudentUpdatePayload) {
  return service.update(id, payload);
}

export function deleteStudent(id: string) {
  return service.remove(id);
}