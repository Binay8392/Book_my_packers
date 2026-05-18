export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 500,
    public readonly code = "INTERNAL_ERROR"
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, "VALIDATION_ERROR");
  }
}

export class DuplicateLeadError extends AppError {
  constructor(message = "A lead with this phone number and service type already exists.") {
    super(message, 409, "DUPLICATE_LEAD");
  }
}

export class AllocationError extends AppError {
  constructor(message = "Unable to allocate exactly three providers for this lead.") {
    super(message, 409, "ALLOCATION_ERROR");
  }
}

export function isMongoDuplicateKeyError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
