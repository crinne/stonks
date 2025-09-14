export class HttpError<T = unknown> extends Error {
  public response: Response;
  public data: T;

  constructor(response: Response, data: T) {
    super((data as any)?.message || response.statusText);
    this.response = response;
    this.data = data;
  }
}