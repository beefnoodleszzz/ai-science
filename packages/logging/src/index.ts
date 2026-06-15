import { redact } from "@studio/core";

export interface LogMetadata {
  requestId?: string;
  jobId?: string;
  projectId?: string;
  [key: string]: any;
}

export class Logger {
  private namespace: string;

  constructor(namespace: string) {
    this.namespace = namespace;
  }

  private format(level: "info" | "warn" | "error" | "debug", message: string, meta?: LogMetadata) {
    const payload: Record<string, any> = {
      timestamp: new Date().toISOString(),
      level,
      namespace: this.namespace,
      message: redact(message),
      ...meta,
    };
    
    // Redact all string properties in the payload to prevent secret leaks
    for (const key in payload) {
      if (typeof payload[key] === "string") {
        payload[key] = redact(payload[key]);
      }
    }
    return JSON.stringify(payload);
  }

  info(message: string, meta?: LogMetadata) {
    console.log(this.format("info", message, meta));
  }

  warn(message: string, meta?: LogMetadata) {
    console.warn(this.format("warn", message, meta));
  }

  error(message: string, error?: Error | unknown, meta?: LogMetadata) {
    const errMsg = error instanceof Error ? error.message : String(error);
    const errStack = error instanceof Error ? error.stack : undefined;
    console.error(this.format("error", message, { ...meta, error: errMsg, stack: errStack }));
  }

  debug(message: string, meta?: LogMetadata) {
    console.debug(this.format("debug", message, meta));
  }
}
