import { HttpClient, HttpRequest, HttpResponse } from "./signalr";
import type { UniApi, UniError, UniHeader, UniRequestSuccess, UniRequestTask } from "./uni-types";

function getUniApi(): UniApi {
  if (typeof uni === "undefined") {
    throw new Error("The global uni API is not available.");
  }

  return uni;
}

function normalizeHeaders(headers?: Record<string, string>): UniHeader {
  return { ...(headers ?? {}) };
}

function normalizeMethod(method?: string): string {
  return method ?? "GET";
}

function errorMessage(error: UniError): string {
  return error.message || error.errMsg || "uni.request failed.";
}

function toContent(data: UniRequestSuccess["data"]): string | ArrayBuffer | undefined {
  if (typeof data === "string" || data instanceof ArrayBuffer) {
    return data;
  }

  if (data === undefined || data === null) {
    return undefined;
  }

  return JSON.stringify(data);
}

export class UniHttpClient extends HttpClient {
  constructor(private readonly uniApi: UniApi = getUniApi()) {
    super();
  }

  public override send(request: HttpRequest): Promise<HttpResponse> {
    if (!request.url) {
      return Promise.reject(new Error("No url was provided for the request."));
    }

    const url = request.url;

    return new Promise((resolve, reject) => {
      let completed = false;
      let task: UniRequestTask = { abort: () => undefined };

      const complete = (callback: () => void) => {
        if (completed) {
          return;
        }

        completed = true;
        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        callback();
      };

      const timeoutId: ReturnType<typeof setTimeout> | undefined = request.timeout
        ? setTimeout(() => {
            if (!completed) {
              task.abort();
              complete(() => reject(new Error(`A timeout occurred after ${request.timeout}ms.`)));
            }
          }, request.timeout)
        : undefined;

      task = this.uniApi.request({
        url,
        method: normalizeMethod(request.method),
        data: request.content,
        header: normalizeHeaders(request.headers),
        responseType: request.responseType === "arraybuffer" ? "arraybuffer" : "text",
        timeout: request.timeout,
        success: (response) => {
          complete(() => {
            const content = toContent(response.data);
            if (content === undefined) {
              resolve(new HttpResponse(response.statusCode, response.errMsg || ""));
            } else {
              resolve(new HttpResponse(response.statusCode, response.errMsg || "", content));
            }
          });
        },
        fail: (error) => {
          complete(() => reject(new Error(errorMessage(error))));
        },
      });

      if (request.abortSignal) {
        request.abortSignal.onabort = () => {
          task.abort();
          complete(() => reject(new Error("The request was aborted.")));
        };
      }
    });
  }

  public override getCookieString(): string {
    return "";
  }
}
