import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { AttendanceCreatePayload, AttendanceRecord } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<AttendanceRecord, AttendanceCreatePayload>("/attendance");

export function getAttendance(query?: ListQuery): Promise<PaginatedResponse<AttendanceRecord>> {
  return service.list(query);
}

export function recordAttendance(payload: AttendanceCreatePayload) {
  return service.create(payload);
}