/* eslint-disable no-console */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
    [key: string]: unknown;
}

const LOG_COLORS = {
    debug: '\x1b[36m', // Cyan
    info: '\x1b[32m',  // Green
    warn: '\x1b[33m',  // Yellow
    error: '\x1b[31m', // Red
    reset: '\x1b[0m',
};

function formatTimestamp(): string {
    return new Date().toISOString();
}

function formatContext(context?: LogContext): string {
    if (!context || Object.keys(context).length === 0) return '';
    return ' ' + JSON.stringify(context);
}

function log(level: LogLevel, message: string, context?: LogContext): void {
    const timestamp = formatTimestamp();
    const color = LOG_COLORS[level];
    const reset = LOG_COLORS.reset;
    const prefix = `${color}[${level.toUpperCase()}]${reset}`;
    const formattedContext = formatContext(context);

    const logMessage = `${timestamp} ${prefix} ${message}${formattedContext}`;

    switch (level) {
        case 'error':
            console.error(logMessage);
            break;
        case 'warn':
            console.warn(logMessage);
            break;
        default:
            console.log(logMessage);
    }
}

export const logger = {
    debug: (message: string, context?: LogContext) => log('debug', message, context),
    info: (message: string, context?: LogContext) => log('info', message, context),
    warn: (message: string, context?: LogContext) => log('warn', message, context),
    error: (message: string, errorOrContext?: unknown) => {
        const context = errorOrContext instanceof Error
            ? { error: errorOrContext.message, stack: errorOrContext.stack }
            : typeof errorOrContext === 'object' && errorOrContext !== null
                ? errorOrContext as LogContext
                : errorOrContext !== undefined
                    ? { error: String(errorOrContext) }
                    : undefined;
        log('error', message, context);
    },

    // API specific helpers
    api: {
        request: (method: string, path: string, context?: LogContext) => {
            log('info', `→ ${method} ${path}`, context);
        },
        response: (method: string, path: string, status: number, durationMs?: number) => {
            const level = status >= 400 ? 'error' : 'info';
            const duration = durationMs ? ` (${durationMs}ms)` : '';
            log(level, `← ${method} ${path} ${status}${duration}`);
        },
        error: (method: string, path: string, error: unknown) => {
            const errorMessage = error instanceof Error ? error.message : String(error);
            log('error', `✗ ${method} ${path} - ${errorMessage}`);
        },
    },
};

export default logger;
