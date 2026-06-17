import type { UniApi, UniError, UniSocketTask } from "./uni-types";

const CONNECTING = 0;
const OPEN = 1;
const CLOSING = 2;
const CLOSED = 3;

function getUniApi(): UniApi {
  if (typeof uni === "undefined") {
    throw new Error("The global uni API is not available.");
  }

  return uni;
}

function errorMessage(error: UniError): string {
  return error.message || error.errMsg || "uni.connectSocket failed.";
}

type Listener = ((event: any) => void) | null;

export class UniWebSocket {
  public static readonly CONNECTING = CONNECTING;
  public static readonly OPEN = OPEN;
  public static readonly CLOSING = CLOSING;
  public static readonly CLOSED = CLOSED;

  public readonly CONNECTING = CONNECTING;
  public readonly OPEN = OPEN;
  public readonly CLOSING = CLOSING;
  public readonly CLOSED = CLOSED;

  public binaryType: BinaryType = "arraybuffer";
  public readyState = CONNECTING;
  public onopen: Listener = null;
  public onmessage: Listener = null;
  public onclose: Listener = null;
  public onerror: Listener = null;

  private readonly socket: UniSocketTask;

  public constructor(url: string, protocols?: string | string[], options?: { headers?: Record<string, string> }) {
    const protocolList = Array.isArray(protocols) ? protocols : protocols ? [protocols] : undefined;

    this.socket = getUniApi().connectSocket({
      url,
      protocols: protocolList,
      header: options?.headers,
      fail: (error) => this.handleError(error),
    });

    this.socket.onOpen((event) => {
      this.readyState = OPEN;
      this.onopen?.(event);
    });

    this.socket.onMessage((event) => {
      this.onmessage?.({ data: event.data });
    });

    this.socket.onError((error) => this.handleError(error));

    this.socket.onClose((event) => {
      this.readyState = CLOSED;
      this.onclose?.({
        code: event.code ?? 1005,
        reason: event.reason ?? "",
        wasClean: true,
      });
    });
  }

  public send(data: string | ArrayBuffer): void {
    if (this.readyState !== OPEN) {
      throw new Error("WebSocket is not open.");
    }

    this.socket.send({
      data,
      fail: (error) => this.handleError(error),
    });
  }

  public close(code?: number, reason?: string): void {
    if (this.readyState === CLOSING || this.readyState === CLOSED) {
      return;
    }

    this.readyState = CLOSING;
    this.socket.close({
      code,
      reason,
      fail: (error) => this.handleError(error),
    });
  }

  public addEventListener(type: string, listener: (event: any) => void): void {
    this.assignListener(type, listener);
  }

  public removeEventListener(type: string, listener: (event: any) => void): void {
    const current = this.getListener(type);
    if (current === listener) {
      this.assignListener(type, null);
    }
  }

  private handleError(error: UniError): void {
    this.onerror?.(new Error(errorMessage(error)));
  }

  private getListener(type: string): Listener {
    switch (type) {
      case "open":
        return this.onopen;
      case "message":
        return this.onmessage;
      case "close":
        return this.onclose;
      case "error":
        return this.onerror;
      default:
        return null;
    }
  }

  private assignListener(type: string, listener: Listener): void {
    switch (type) {
      case "open":
        this.onopen = listener;
        break;
      case "message":
        this.onmessage = listener;
        break;
      case "close":
        this.onclose = listener;
        break;
      case "error":
        this.onerror = listener;
        break;
    }
  }
}
