import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { AnnouncementCreatePayload, AnnouncementRecord } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<AnnouncementRecord, AnnouncementCreatePayload>("/announcements");

export function getAnnouncements(query?: ListQuery): Promise<PaginatedResponse<AnnouncementRecord>> {
  return service.list(query);
}

export function createAnnouncement(payload: AnnouncementCreatePayload) {
  return service.create(payload);
}