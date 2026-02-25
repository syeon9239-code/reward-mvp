export class AppError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

export function getErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return {
      status: error.status,
      body: { error: error.message }
    };
  }

  console.error(error);

  return {
    status: 500,
    body: { error: "서버 오류가 발생했습니다." }
  };
}
