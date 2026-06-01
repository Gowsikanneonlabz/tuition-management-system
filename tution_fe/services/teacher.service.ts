import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { TeacherCreatePayload, TeacherRecord, TeacherUpdatePayload } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<TeacherRecord, TeacherCreatePayload, TeacherUpdatePayload>("/teachers");

export function getTeachers(query?: ListQuery): Promise<PaginatedResponse<TeacherRecord>> {
  return service.list(query);
}

export function createTeacher(payload: TeacherCreatePayload) {
  return service.create(payload);
}

export function updateTeacher(id: string, payload: TeacherUpdatePayload) {
  return service.update(id, payload);
}

export function deleteTeacher(id: string) {
  return service.remove(id);
}