export class ApiResponse<T> {
  ok: true;
  data: T;

  constructor(data: T) {
    this.ok = true;
    this.data = data;
  }
}
