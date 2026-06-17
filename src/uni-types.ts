export type UniHeader = Record<string, string>;

export interface UniRequestOptions {
  url: string;
  method?: string;
  data?: string | ArrayBuffer;
  header?: UniHeader;
  responseType?: "text" | "arraybuffer";
  timeout?: number;
  success?: (response: UniRequestSuccess) => void;
  fail?: (error: UniError) => void;
}

export interface UniRequestSuccess {
  statusCode: number;
  errMsg?: string;
  data?: string | ArrayBuffer | object;
}

export interface UniError {
  errMsg?: string;
  message?: string;
}

export interface UniRequestTask {
  abort(): void;
}

export interface UniSocketOpenEvent {
  header?: UniHeader;
}

export interface UniSocketMessageEvent {
  data: string | ArrayBuffer;
}

export interface UniSocketCloseEvent {
  code?: number;
  reason?: string;
}

export interface UniSocketTask {
  send(options: {
    data: string | ArrayBuffer;
    success?: () => void;
    fail?: (error: UniError) => void;
  }): void;
  close(options?: {
    code?: number;
    reason?: string;
    success?: () => void;
    fail?: (error: UniError) => void;
  }): void;
  onOpen(callback: (event: UniSocketOpenEvent) => void): void;
  onMessage(callback: (event: UniSocketMessageEvent) => void): void;
  onClose(callback: (event: UniSocketCloseEvent) => void): void;
  onError(callback: (error: UniError) => void): void;
}

export interface UniConnectSocketOptions {
  url: string;
  protocols?: string[];
  header?: UniHeader;
  success?: () => void;
  fail?: (error: UniError) => void;
}

export interface UniApi {
  request(options: UniRequestOptions): UniRequestTask;
  connectSocket(options: UniConnectSocketOptions): UniSocketTask;
}

declare global {
  const uni: UniApi | undefined;
}
