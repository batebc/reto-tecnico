export type HttpResponse<T = any> = {
  status: number;
  data: T;
};

export interface HttpClient {
  get<T = any>(
    url: string,
    config?: Record<string, any>
  ): Promise<HttpResponse<T>>;
  post<T = any>(
    url: string,
    data?: any,
    config?: Record<string, any>
  ): Promise<HttpResponse<T>>;
}
