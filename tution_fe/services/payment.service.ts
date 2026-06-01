import type { ListQuery, PaginatedResponse } from "@/types/api";
import type { PaymentCreatePayload, PaymentRecord } from "@/types/contracts";
import { createResourceService } from "./resource.factory";

const service = createResourceService<PaymentRecord, PaymentCreatePayload>("/payments");

export function getPayments(query?: ListQuery): Promise<PaginatedResponse<PaymentRecord>> {
  return service.list(query);
}

export function createPayment(payload: PaymentCreatePayload) {
  return service.create(payload);
}