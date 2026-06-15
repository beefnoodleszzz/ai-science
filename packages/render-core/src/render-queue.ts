import * as os from "node:os";

export type RenderJob = {
  id: string;
  projectId: string;
  kind: "preview" | "export";
  run: () => Promise<void>;
};

class RenderQueue {
  private maxConcurrency: number;
  private activeCount = 0;
  private queue: (() => Promise<void>)[] = [];
  private inflight = new Map<string, Promise<void>>();

  constructor(maxConcurrency: number) {
    this.maxConcurrency = maxConcurrency;
  }

  enqueue(job: RenderJob): Promise<void> {
    const existing = this.inflight.get(job.id);
    if (existing) return existing;

    const promise = new Promise<void>((resolve, reject) => {
      const task = async () => {
        try {
          await job.run();
          resolve();
        } catch (err) {
          reject(err);
        }
      };

      this.queue.push(task);
      this.next();
    });

    this.inflight.set(job.id, promise);
    
    promise.catch(() => {}).finally(() => {
      this.inflight.delete(job.id);
    });

    return promise;
  }

  private async next() {
    if (this.activeCount >= this.maxConcurrency || this.queue.length === 0) {
      return;
    }

    const task = this.queue.shift();
    if (!task) return;

    this.activeCount++;
    try {
      await task();
    } finally {
      this.activeCount--;
      this.next();
    }
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  getActiveCount(): number {
    return this.activeCount;
  }
}

// Calculate concurrency limit based on CPU cores and total memory
const cpuBound = Math.max(1, Math.floor(os.cpus().length / 2));
const memBound = Math.max(1, Math.floor(os.totalmem() / 1024 / 1024 / 1024 / 4));
const maxConcurrency = Math.max(1, Math.min(cpuBound, memBound, 3));

export const renderQueue = new RenderQueue(maxConcurrency);
