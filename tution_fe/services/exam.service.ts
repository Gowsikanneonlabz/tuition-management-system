import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { ExamCreatePayload, ExamRecord } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<ExamRecord, ExamCreatePayload>("/exams");

export function getExams(query?: ListQuery): Promise<PaginatedResponse<ExamRecord>> {
  return service.list(query);
}

export function createExam(payload: ExamCreatePayload) {
  return service.create(payload);
}