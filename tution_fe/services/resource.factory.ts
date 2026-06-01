import { api } from "@/lib/axios";
import type { ApiResponse, ListQuery, PaginatedResponse } from "@/types/api";
import { buildQueryParams } from "./query";

export function createResourceService<TItem, TCreate, TUpdate = Partial<TCreate>>(basePath: string) {
  return {
    list(query?: ListQuery) {
      return api.get<{ data: PaginatedResponse<TItem> }>(basePath, { params: buildQueryParams(query) }).then((response) => response.data.data);
    },
    getById(id: string) {
      return api.get<{ data: ApiResponse<TItem> }>(`${basePath}/${id}`).then((response) => response.data.data.data);
    },
    create(payload: TCreate) {
      return api.post<{ data: ApiResponse<TItem> }>(basePath, payload).then((response) => response.data.data.data);
    },
    update(id: string, payload: TUpdate) {
      return api.patch<{ data: ApiResponse<TItem> }>(`${basePath}/${id}`, payload).then((response) => response.data.data.data);
    },
    remove(id: string) {
      return api.delete(`${basePath}/${id}`).then(() => undefined);
    },
  };
}