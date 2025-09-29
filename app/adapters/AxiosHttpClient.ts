import axios, { AxiosInstance } from "axios";
import type { HttpClient, HttpResponse } from "./HttpClient";

export class AxiosHttpClient implements HttpClient {
  private client: AxiosInstance;

  constructor(baseUrl?: string, client?: AxiosInstance) {
    this.client = client ?? axios.create({ baseURL: baseUrl });
  }

  async get<T = any>(
    url: string,
    config?: Record<string, any>
  ): Promise<HttpResponse<T>> {
    const res = await this.client.get<T>(url, config);
    return { status: res.status, data: res.data };
  }

  async post<T = any>(
    url: string,
    data?: any,
    config?: Record<string, any>
  ): Promise<HttpResponse<T>> {
    const res = await this.client.post<T>(url, data, config);
    return { status: res.status, data: res.data };
  }
}
