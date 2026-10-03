interface ErrorResponse {
  response?: { data?: { message?: unknown } };
}

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const message = (error as ErrorResponse).response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
};
