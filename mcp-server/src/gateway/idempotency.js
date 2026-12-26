/* Idempotency & Transaction Manager for SlideBeta MCP Gateway */
export class TransactionCoordinator {
  constructor(ttlMs = 10 * 60 * 1000, maxEntries = 500) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.cache = new Map();
  }

  getCached(operationId) {
    if (!operationId || typeof operationId !== 'string') return null;
    const rec = this.cache.get(operationId);
    if (!rec) return null;
    if (rec.expiresAt <= Date.now()) {
      this.cache.delete(operationId);
      return null;
    }
    return rec.result;
  }

  setCached(operationId, result) {
    if (!operationId || typeof operationId !== 'string') return;
    if (this.cache.size >= this.maxEntries) {
      const oldest = this.cache.keys().next().value;
      if (oldest) this.cache.delete(oldest);
    }
    this.cache.set(operationId, { result, expiresAt: Date.now() + this.ttlMs });
  }

  async execute(service, { toolName, operationId, fn }) {
    const cached = this.getCached(operationId);
    if (cached !== null) {
      return {
        ...cached,
        idempotentReplay: true,
        operationId
      };
    }

    const rollbackSnap = service.captureSnapshot();
    service.beginStep();
    try {
      const result = await fn();
      service.endStep();
      if (operationId) this.setCached(operationId, result);
      return result;
    } catch (err) {
      service.endStep(true);
      service.restoreSnapshot(rollbackSnap);
      throw err;
    }
  }
}
