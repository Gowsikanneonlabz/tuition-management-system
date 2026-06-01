import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { TimetableCreatePayload, TimetableSlot } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<TimetableSlot, TimetableCreatePayload>("/timetable");

export function getTimetable(query?: ListQuery): Promise<PaginatedResponse<TimetableSlot>> {
  return service.list(query);
}

export function createTimetableSlot(payload: TimetableCreatePayload) {
  return service.create(payload);
}