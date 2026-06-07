interface LogEntry {
  timestamp: string
  level: 'info' | 'warn' | 'error' | 'debug'
  service: string
  message: string
  data?: Record<string, any>
  requestId?: string
}

// In-memory log storage (replace with database in production)
const logs: LogEntry[] = []
const MAX_LOGS = 1000

/**
 * Log entry with structured data
 */
export function logEvent(
  level: LogEntry['level'],
  service: string,
  message: string,
  data?: Record<string, any>
): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    service,
    message,
    data,
  }

  logs.push(entry)

  // Keep only recent logs
  if (logs.length > MAX_LOGS) {
    logs.shift()
  }

  // Also log to console in development
  if (process.env.NODE_ENV === 'development') {
    const prefix = `[${service}] ${level.toUpperCase()}`
    if (data) {
      console.log(prefix, message, data)
    } else {
      console.log(prefix, message)
    }
  }
}

/**
 * Track payment events
 */
export function logPaymentEvent(
  status: 'initiated' | 'success' | 'failed',
  reference: string,
  data?: Record<string, any>
): void {
  logEvent('info', 'PAYMENT', `Payment ${status}: ${reference}`, {
    reference,
    status,
    ...data,
  })
}

/**
 * Track SMS events
 */
export function logSMSEvent(
  status: 'sent' | 'failed' | 'retry',
  phone: string,
  data?: Record<string, any>
): void {
  logEvent('info', 'SMS', `SMS ${status}: ${phone}`, {
    phone,
    status,
    ...data,
  })
}

/**
 * Track order events
 */
export function logOrderEvent(
  status: 'created' | 'confirmed' | 'completed' | 'failed',
  reference: string,
  data?: Record<string, any>
): void {
  logEvent('info', 'ORDER', `Order ${status}: ${reference}`, {
    reference,
    status,
    ...data,
  })
}

/**
 * Track API errors
 */
export function logError(
  service: string,
  error: Error | string,
  context?: Record<string, any>
): void {
  const message = error instanceof Error ? error.message : String(error)
  logEvent('error', service, message, context)
}

/**
 * Track warnings
 */
export function logWarning(
  service: string,
  message: string,
  context?: Record<string, any>
): void {
  logEvent('warn', service, message, context)
}

/**
 * Get logs for debugging/monitoring
 */
export function getLogs(options?: {
  service?: string
  level?: LogEntry['level']
  limit?: number
}): LogEntry[] {
  const { service, level, limit = 50 } = options || {}

  let filtered = logs

  if (service) {
    filtered = filtered.filter(log => log.service === service)
  }

  if (level) {
    filtered = filtered.filter(log => log.level === level)
  }

  return filtered.slice(-limit)
}

/**
 * Get logs grouped by service
 */
export function getLogsSummary(): Record<string, number> {
  const summary: Record<string, number> = {}

  logs.forEach(log => {
    summary[log.service] = (summary[log.service] || 0) + 1
  })

  return summary
}

/**
 * Clear all logs (use with caution)
 */
export function clearLogs(): void {
  logs.length = 0
  console.log('[LOGGER] All logs cleared')
}

/**
 * Export logs as JSON for backup
 */
export function exportLogs(): string {
  return JSON.stringify(logs, null, 2)
}
