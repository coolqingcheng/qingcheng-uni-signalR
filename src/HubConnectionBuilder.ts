import {
  HubConnectionBuilder as MicrosoftHubConnectionBuilder,
  HttpTransportType,
  type IHttpConnectionOptions,
  type ITransport,
} from "./signalr";
import { UniHttpClient } from "./UniHttpClient";
import { UniWebSocket } from "./UniWebSocket";

function isCustomTransport(transport: unknown): transport is ITransport {
  return typeof transport === "object" && transport !== null && "connect" in transport;
}

function normalizeOptions(options?: IHttpConnectionOptions | HttpTransportType | ITransport): IHttpConnectionOptions {
  const normalized: IHttpConnectionOptions =
    typeof options === "number" || isCustomTransport(options) ? { transport: options } : { ...(options ?? {}) };

  if (isCustomTransport(normalized.transport)) {
    return {
      ...normalized,
      httpClient: normalized.httpClient ?? new UniHttpClient(),
    };
  }

  if (
    normalized.transport !== undefined &&
    normalized.transport !== HttpTransportType.None &&
    normalized.transport !== HttpTransportType.WebSockets
  ) {
    throw new Error("signalr-uni only supports HttpTransportType.WebSockets.");
  }

  return {
    ...normalized,
    transport: HttpTransportType.WebSockets,
    httpClient: normalized.httpClient ?? new UniHttpClient(),
    WebSocket: (normalized as any).WebSocket ?? UniWebSocket,
  } as IHttpConnectionOptions;
}

export class HubConnectionBuilder extends MicrosoftHubConnectionBuilder {
  public override withUrl(url: string): this;
  public override withUrl(url: string, transportType: HttpTransportType): this;
  public override withUrl(url: string, options: IHttpConnectionOptions): this;
  public override withUrl(url: string, options?: IHttpConnectionOptions | HttpTransportType | ITransport): this {
    return super.withUrl(url, normalizeOptions(options)) as unknown as this;
  }
}
