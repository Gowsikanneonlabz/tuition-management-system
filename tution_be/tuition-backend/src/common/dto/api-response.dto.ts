/**
 * Standard API Response DTO
 */
export class ApiResponseDto<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  errors?: any;
  timestamp?: string;

  constructor(
    success: boolean,
    statusCode: number,
    message: string,
    data?: T,
    errors?: any,
  ) {
    this.success = success;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.errors = errors;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Paginated API Response DTO
 */
export class PaginatedResponseDto<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  timestamp: string;

  constructor(
    data: T[],
    page: number,
    limit: number,
    total: number,
  ) {
    this.success = true;
    this.statusCode = 200;
    this.message = 'Data retrieved successfully';
    this.data = data;
    this.pagination = {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    };
    this.timestamp = new Date().toISOString();
  }
}
