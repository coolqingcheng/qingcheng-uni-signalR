import { HubConnectionBuilder as HubConnectionBuilder$1, HttpTransportType, IHttpConnectionOptions, HttpClient, HttpRequest, HttpResponse } from '@microsoft/signalr/dist/esm/index.js';
export * from '@microsoft/signalr/dist/esm/index.js';

declare class HubConnectionBuilder extends HubConnectionBuilder$1 {
    withUrl(url: string): this;
    withUrl(url: string, transportType: HttpTransportType): this;
    withUrl(url: string, options: IHttpConnectionOptions): this;
}

type UniHeader = Record<string, string>;
interface UniRequestOptions {
    url: string;
    method?: string;
    data?: string | ArrayBuffer;
    header?: UniHeader;
    responseType?: "text" | "arraybuffer";
    timeout?: number;
    success?: (response: UniRequestSuccess) => void;
    fail?: (error: UniError) => void;
}
interface UniRequestSuccess {
    statusCode: number;
    errMsg?: string;
    data?: string | ArrayBuffer | object;
}
interface UniError {
    errMsg?: string;
    message?: string;
}
interface UniRequestTask {
    abort(): void;
}
interface UniSocketOpenEvent {
    header?: UniHeader;
}
interface UniSocketMessageEvent {
    data: string | ArrayBuffer;
}
interface UniSocketCloseEvent {
    code?: number;
    reason?: string;
}
interface UniSocketTask {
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
interface UniConnectSocketOptions {
    url: string;
    protocols?: string[];
    header?: UniHeader;
    success?: () => void;
    fail?: (error: UniError) => void;
}
interface UniApi {
    request(options: UniRequestOptions): UniRequestTask;
    connectSocket(options: UniConnectSocketOptions): UniSocketTask;
}
declare global {
    const uni: UniApi | undefined;
}

declare class UniHttpClient extends HttpClient {
    private readonly uniApi;
    constructor(uniApi?: UniApi);
    send(request: HttpRequest): Promise<HttpResponse>;
    getCookieString(): string;
}

type Listener = ((event: any) => void) | null;
declare class UniWebSocket {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSING = 2;
    static readonly CLOSED = 3;
    readonly CONNECTING = 0;
    readonly OPEN = 1;
    readonly CLOSING = 2;
    readonly CLOSED = 3;
    binaryType: BinaryType;
    readyState: number;
    onopen: Listener;
    onmessage: Listener;
    onclose: Listener;
    onerror: Listener;
    private readonly socket;
    constructor(url: string, protocols?: string | string[], options?: {
        headers?: Record<string, string>;
    });
    send(data: string | ArrayBuffer): void;
    close(code?: number, reason?: string): void;
    addEventListener(type: string, listener: (event: any) => void): void;
    removeEventListener(type: string, listener: (event: any) => void): void;
    private handleError;
    private getListener;
    private assignListener;
}

export { HubConnectionBuilder, type UniApi, UniHttpClient, UniWebSocket };
