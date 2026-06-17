"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  HubConnectionBuilder: () => HubConnectionBuilder,
  UniHttpClient: () => UniHttpClient,
  UniWebSocket: () => UniWebSocket
});
module.exports = __toCommonJS(index_exports);

// src/signalr.ts
var signalr_exports = {};
__reExport(signalr_exports, require("@microsoft/signalr/dist/esm/index.js"));

// src/index.ts
__reExport(index_exports, signalr_exports, module.exports);

// src/UniHttpClient.ts
function getUniApi() {
  if (typeof uni === "undefined") {
    throw new Error("The global uni API is not available.");
  }
  return uni;
}
function normalizeHeaders(headers) {
  return { ...headers != null ? headers : {} };
}
function normalizeMethod(method) {
  return method != null ? method : "GET";
}
function errorMessage(error) {
  return error.message || error.errMsg || "uni.request failed.";
}
function toContent(data) {
  if (typeof data === "string" || data instanceof ArrayBuffer) {
    return data;
  }
  if (data === void 0 || data === null) {
    return void 0;
  }
  return JSON.stringify(data);
}
var UniHttpClient = class extends signalr_exports.HttpClient {
  constructor(uniApi = getUniApi()) {
    super();
    this.uniApi = uniApi;
  }
  send(request) {
    if (!request.url) {
      return Promise.reject(new Error("No url was provided for the request."));
    }
    const url = request.url;
    return new Promise((resolve, reject) => {
      let completed = false;
      let task = { abort: () => void 0 };
      const complete = (callback) => {
        if (completed) {
          return;
        }
        completed = true;
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        callback();
      };
      const timeoutId = request.timeout ? setTimeout(() => {
        if (!completed) {
          task.abort();
          complete(() => reject(new Error(`A timeout occurred after ${request.timeout}ms.`)));
        }
      }, request.timeout) : void 0;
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
            if (content === void 0) {
              resolve(new signalr_exports.HttpResponse(response.statusCode, response.errMsg || ""));
            } else {
              resolve(new signalr_exports.HttpResponse(response.statusCode, response.errMsg || "", content));
            }
          });
        },
        fail: (error) => {
          complete(() => reject(new Error(errorMessage(error))));
        }
      });
      if (request.abortSignal) {
        request.abortSignal.onabort = () => {
          task.abort();
          complete(() => reject(new Error("The request was aborted.")));
        };
      }
    });
  }
  getCookieString() {
    return "";
  }
};

// src/UniWebSocket.ts
var CONNECTING = 0;
var OPEN = 1;
var CLOSING = 2;
var CLOSED = 3;
function getUniApi2() {
  if (typeof uni === "undefined") {
    throw new Error("The global uni API is not available.");
  }
  return uni;
}
function errorMessage2(error) {
  return error.message || error.errMsg || "uni.connectSocket failed.";
}
var UniWebSocket = class {
  constructor(url, protocols, options) {
    this.CONNECTING = CONNECTING;
    this.OPEN = OPEN;
    this.CLOSING = CLOSING;
    this.CLOSED = CLOSED;
    this.binaryType = "arraybuffer";
    this.readyState = CONNECTING;
    this.onopen = null;
    this.onmessage = null;
    this.onclose = null;
    this.onerror = null;
    const protocolList = Array.isArray(protocols) ? protocols : protocols ? [protocols] : void 0;
    this.socket = getUniApi2().connectSocket({
      url,
      protocols: protocolList,
      header: options == null ? void 0 : options.headers,
      fail: (error) => this.handleError(error)
    });
    this.socket.onOpen((event) => {
      var _a;
      this.readyState = OPEN;
      (_a = this.onopen) == null ? void 0 : _a.call(this, event);
    });
    this.socket.onMessage((event) => {
      var _a;
      (_a = this.onmessage) == null ? void 0 : _a.call(this, { data: event.data });
    });
    this.socket.onError((error) => this.handleError(error));
    this.socket.onClose((event) => {
      var _a, _b, _c;
      this.readyState = CLOSED;
      (_c = this.onclose) == null ? void 0 : _c.call(this, {
        code: (_a = event.code) != null ? _a : 1005,
        reason: (_b = event.reason) != null ? _b : "",
        wasClean: true
      });
    });
  }
  send(data) {
    if (this.readyState !== OPEN) {
      throw new Error("WebSocket is not open.");
    }
    this.socket.send({
      data,
      fail: (error) => this.handleError(error)
    });
  }
  close(code, reason) {
    if (this.readyState === CLOSING || this.readyState === CLOSED) {
      return;
    }
    this.readyState = CLOSING;
    this.socket.close({
      code,
      reason,
      fail: (error) => this.handleError(error)
    });
  }
  addEventListener(type, listener) {
    this.assignListener(type, listener);
  }
  removeEventListener(type, listener) {
    const current = this.getListener(type);
    if (current === listener) {
      this.assignListener(type, null);
    }
  }
  handleError(error) {
    var _a;
    (_a = this.onerror) == null ? void 0 : _a.call(this, new Error(errorMessage2(error)));
  }
  getListener(type) {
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
  assignListener(type, listener) {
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
};
UniWebSocket.CONNECTING = CONNECTING;
UniWebSocket.OPEN = OPEN;
UniWebSocket.CLOSING = CLOSING;
UniWebSocket.CLOSED = CLOSED;

// src/HubConnectionBuilder.ts
function isCustomTransport(transport) {
  return typeof transport === "object" && transport !== null && "connect" in transport;
}
function normalizeOptions(options) {
  var _a, _b, _c;
  const normalized = typeof options === "number" || isCustomTransport(options) ? { transport: options } : { ...options != null ? options : {} };
  if (isCustomTransport(normalized.transport)) {
    return {
      ...normalized,
      httpClient: (_a = normalized.httpClient) != null ? _a : new UniHttpClient()
    };
  }
  if (normalized.transport !== void 0 && normalized.transport !== signalr_exports.HttpTransportType.None && normalized.transport !== signalr_exports.HttpTransportType.WebSockets) {
    throw new Error("signalr-uni only supports HttpTransportType.WebSockets.");
  }
  return {
    ...normalized,
    transport: signalr_exports.HttpTransportType.WebSockets,
    httpClient: (_b = normalized.httpClient) != null ? _b : new UniHttpClient(),
    WebSocket: (_c = normalized.WebSocket) != null ? _c : UniWebSocket
  };
}
var HubConnectionBuilder = class extends signalr_exports.HubConnectionBuilder {
  withUrl(url, options) {
    return super.withUrl(url, normalizeOptions(options));
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HubConnectionBuilder,
  UniHttpClient,
  UniWebSocket
});
