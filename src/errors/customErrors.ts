class ExpressError extends Error {
  statusCode: number;
  constructor(
    message: string = "Internal Server Error",
    statusCode: number = 500,
  ) {
    super(message);
    this.statusCode = statusCode;
  }
}

class UnauthorizedUserError extends ExpressError {
  constructor(message: string) {
    super(message, 401);
  }
}

export { ExpressError, UnauthorizedUserError };
