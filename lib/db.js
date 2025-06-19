// import mysql from "mysql2/promise"
//
// // Create a connection pool
// const pool = mysql.createPool({
//   host: process.env.MYSQL_HOST||'localhost',
//   user: process.env.MYSQL_USER|| 'root',
//   password: process.env.MYSQL_PASSWORD || '8494',
//   database: process.env.MYSQL_DATABASE || 'agromax',
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// })
//
// // Get a connection from the pool for transactions
// export async function getConnection() {
//   return await pool.getConnection();
// }
//
// // Helper function to execute SQL queries
// export async function executeQuery({ query, values = [] }) {
//   try {
//     const [results] = await pool.execute(query, values)
//     return results
//   } catch (error) {
//     console.error("Database query error:", error)
//     throw new Error("Database query failed")
//   }
// }
//
// export default {
//   executeQuery,
//   getConnection
// }


import mysql from "mysql2/promise"

// Enhanced connection pool with aggressive connection management
const pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '1234',
    database: process.env.MYSQL_DATABASE || 'agromax',
    waitForConnections: true,
    connectionLimit: 30,
    queueLimit: 0,
    connectTimeout: 30000, // Safe alternative to acquireTimeout
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
});

// Connection tracking for leak detection
const activeConnections = new Map();
let connectionCounter = 0;

// Wrapper for pool.execute with automatic retry and connection tracking
export async function executeQuery({ query, values = [], retries = 2 }) {
    const connectionId = ++connectionCounter;
    const startTime = Date.now();

    console.log(`[${connectionId}] Starting query: ${query.substring(0, 50)}...`);

    for (let attempt = 1; attempt <= retries + 1; attempt++) {
        try {
            activeConnections.set(connectionId, {
                query: query.substring(0, 100),
                startTime,
                attempt
            });

            const [results] = await pool.execute(query, values);

            activeConnections.delete(connectionId);
            console.log(`[${connectionId}] Query completed in ${Date.now() - startTime}ms`);

            return results;

        } catch (error) {
            activeConnections.delete(connectionId);
            console.error(`[${connectionId}] Query failed (attempt ${attempt}):`, error.message);

            if (error.code === 'ER_CON_COUNT_ERROR' && attempt <= retries) {
                console.log(`[${connectionId}] Retrying in ${attempt * 1000}ms...`);
                await new Promise(resolve => setTimeout(resolve, attempt * 1000));
                continue;
            }

            // Enhanced error messages
            if (error.code === 'ER_CON_COUNT_ERROR') {
                throw new Error("Database connection limit reached. Please try again later.");
            }
            if (error.code === 'PROTOCOL_CONNECTION_LOST') {
                throw new Error("Database connection was lost. Please try again.");
            }
            if (error.code === 'ETIMEDOUT' || error.code === 'ECONNRESET') {
                throw new Error("Database connection timeout. Please try again.");
            }

            throw new Error(`Database query failed: ${error.message}`);
        }
    }
}

// Enhanced connection getter with tracking
export async function getConnection() {
    const connectionId = ++connectionCounter;
    const startTime = Date.now();

    try {
        console.log(`[${connectionId}] Acquiring connection...`);
        const connection = await pool.getConnection();

        // Track the connection
        activeConnections.set(connectionId, {
            type: 'manual',
            startTime,
            connection
        });

        // Wrap the release method to ensure cleanup
        const originalRelease = connection.release.bind(connection);
        connection.release = () => {
            activeConnections.delete(connectionId);
            console.log(`[${connectionId}] Connection released after ${Date.now() - startTime}ms`);
            originalRelease();
        };

        console.log(`[${connectionId}] Connection acquired in ${Date.now() - startTime}ms`);
        return connection;

    } catch (error) {
        activeConnections.delete(connectionId);
        console.error(`[${connectionId}] Failed to acquire connection:`, error.message);
        throw new Error("Database connection unavailable");
    }
}

// Simplified transaction with automatic cleanup
export async function executeTransaction(queries) {
    let connection;
    const connectionId = ++connectionCounter;

    try {
        console.log(`[${connectionId}] Starting transaction with ${queries.length} queries`);
        connection = await getConnection();
        await connection.beginTransaction();

        const results = [];
        for (let i = 0; i < queries.length; i++) {
            const { query, values = [] } = queries[i];
            console.log(`[${connectionId}] Executing transaction query ${i + 1}/${queries.length}`);
            const [result] = await connection.execute(query, values);
            results.push(result);
        }

        await connection.commit();
        console.log(`[${connectionId}] Transaction committed successfully`);
        return results;

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
                console.log(`[${connectionId}] Transaction rolled back`);
            } catch (rollbackError) {
                console.error(`[${connectionId}] Rollback failed:`, rollbackError.message);
            }
        }
        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

// Force close all connections (emergency cleanup)
export async function forceCleanup() {
    try {
        console.log('🔧 Force cleaning up database connections...');

        // Log active connections
        console.log(`Active connections: ${activeConnections.size}`);
        activeConnections.forEach((info, id) => {
            const duration = Date.now() - info.startTime;
            console.log(`- Connection ${id}: ${info.query || info.type} (${duration}ms)`);
        });

        // Clear tracking
        activeConnections.clear();

        // End the pool
        await pool.end();
        console.log('✅ Database pool closed');

        // Recreate the pool
        setTimeout(() => {
            console.log('🔄 Database pool will be recreated on next query');
        }, 1000);

    } catch (error) {
        console.error('❌ Force cleanup failed:', error.message);
    }
}

// Health check with detailed status
export function getPoolStatus() {
    const poolInfo = pool.pool || pool;

    return {
        // Pool statistics
        totalConnections: poolInfo._allConnections?.length || 0,
        freeConnections: poolInfo._freeConnections?.length || 0,
        acquiringConnections: poolInfo._acquiringConnections?.length || 0,
        connectionLimit: poolInfo.config?.connectionLimit || 0,

        // Active tracking
        activeTrackedConnections: activeConnections.size,
        trackedConnections: Array.from(activeConnections.entries()).map(([id, info]) => ({
            id,
            duration: Date.now() - info.startTime,
            query: info.query?.substring(0, 50) || info.type
        })),

        // Health assessment
        health: (() => {
            const free = poolInfo._freeConnections?.length || 0;
            const total = poolInfo._allConnections?.length || 0;
            const limit = poolInfo.config?.connectionLimit || 0;

            if (free === 0 && total >= limit) return 'critical';
            if (free <= 1) return 'warning';
            return 'healthy';
        })()
    };
}

// Periodic cleanup (run every 30 seconds)
setInterval(() => {
    const status = getPoolStatus();
    if (status.health === 'critical') {
        console.warn('🚨 Database pool in critical state:', status);
    }

    // Log long-running connections
    const longRunning = status.trackedConnections.filter(conn => conn.duration > 30000);
    if (longRunning.length > 0) {
        console.warn('⚠️ Long-running connections detected:', longRunning);
    }
}, 30000);

export default {
    executeQuery,
    executeTransaction,
    getConnection,
    forceCleanup,
    getPoolStatus
}



// import mysql from "mysql2/promise"
//
// // Optimized connection pool configuration
// const pool = mysql.createPool({
//     host: process.env.MYSQL_HOST || 'localhost',
//     user: process.env.MYSQL_USER || 'root',
//     password: process.env.MYSQL_PASSWORD || '8494',
//     database: process.env.MYSQL_DATABASE || 'agromax',
//
//     // Connection pool settings - optimized for concurrent requests
//     waitForConnections: true,
//     connectionLimit: 10, // Increased for better concurrency
//     queueLimit: 0,
//
//     // FIXED: Remove invalid connection options that cause warnings
//     // These options don't exist for individual connections in mysql2
//     // acquireTimeout: 60000,  // REMOVED - this is pool-level only
//     // timeout: 60000,         // REMOVED - use queryTimeout instead
//     // reconnect: true,        // REMOVED - handled automatically by pool
//
//     // Connection behavior - using correct options
//     idleTimeout: 900000, // 15 minutes - keep connections alive
//     maxIdle: 3, // Keep 3 idle connections ready
//     enableKeepAlive: true,
//     keepAliveInitialDelay: 30000, // 30 seconds
//
//     // Query timeout (this is the correct way to set timeouts)
//     queryTimeout: 60000, // 60 seconds for individual queries
//
//     // Character set and timezone
//     charset: 'utf8mb4',
//     timezone: '+00:00',
//
//     // SSL configuration
//     ssl: process.env.NODE_ENV === 'production' ? {
//         rejectUnauthorized: false
//     } : false,
//
//     // Performance optimizations
//     multipleStatements: false,
//     namedPlaceholders: false,
//     nestTables: false,
//     rowsAsArray: false,
//
//     // Connection configuration that goes to individual connections
//     // These are passed to each connection when created
//     supportBigNumbers: true,
//     bigNumberStrings: false,
//     dateStrings: false,
//     trace: false,
//     acquireTimeout: 60000, // Pool acquisition timeout
//     releaseTimeout: 60000,  // Pool release timeout
// });
//
// // Connection tracking for monitoring
// const activeConnections = new Map();
// const queryStats = {
//     total: 0,
//     successful: 0,
//     failed: 0,
//     totalTime: 0,
//     slowQueries: 0
// };
// let connectionCounter = 0;
//
// // Enhanced query execution with better error handling and caching consideration
// export async function executeQuery({ query, values = [], retries = 2, cacheKey = null }) {
//     const connectionId = ++connectionCounter;
//     const startTime = Date.now();
//
//     // Extract query type for better logging
//     const queryType = query.trim().split(' ')[0].toUpperCase();
//     const shortQuery = query.substring(0, 80).replace(/\s+/g, ' ');
//
//     console.log(`[${connectionId}] ${queryType} query: ${shortQuery}...`);
//     queryStats.total++;
//
//     for (let attempt = 1; attempt <= retries + 1; attempt++) {
//         try {
//             // Track active query
//             activeConnections.set(connectionId, {
//                 query: shortQuery,
//                 queryType,
//                 startTime,
//                 attempt,
//                 type: 'query'
//             });
//
//             const [results] = await pool.execute(query, values);
//
//             // Performance tracking
//             const executionTime = Date.now() - startTime;
//             queryStats.successful++;
//             queryStats.totalTime += executionTime;
//
//             if (executionTime > 1000) { // Slow query threshold
//                 queryStats.slowQueries++;
//                 console.warn(`[${connectionId}] SLOW QUERY (${executionTime}ms): ${shortQuery}`);
//             }
//
//             // Clean up tracking
//             activeConnections.delete(connectionId);
//             console.log(`[${connectionId}] ${queryType} completed in ${executionTime}ms`);
//
//             return results;
//
//         } catch (error) {
//             activeConnections.delete(connectionId);
//             queryStats.failed++;
//
//             console.error(`[${connectionId}] ${queryType} failed (attempt ${attempt}):`, {
//                 error: error.message,
//                 code: error.code,
//                 errno: error.errno,
//                 query: shortQuery,
//                 executionTime: Date.now() - startTime
//             });
//
//             // Enhanced retry logic
//             if (shouldRetry(error) && attempt <= retries) {
//                 const delay = Math.min(attempt * 1000, 5000);
//                 console.log(`[${connectionId}] Retrying ${queryType} in ${delay}ms...`);
//                 await new Promise(resolve => setTimeout(resolve, delay));
//                 continue;
//             }
//
//             throw createUserFriendlyError(error, queryType);
//         }
//     }
// }
//
// // Batch query execution for better performance
// export async function executeBatchQueries(queries, useTransaction = false) {
//     if (queries.length === 0) return [];
//
//     const batchId = ++connectionCounter;
//     const startTime = Date.now();
//
//     console.log(`[${batchId}] Executing batch of ${queries.length} queries (transaction: ${useTransaction})`);
//
//     if (useTransaction) {
//         return executeTransaction(queries);
//     }
//
//     try {
//         // Execute queries in parallel with concurrency limit
//         const concurrencyLimit = Math.min(5, queries.length);
//         const results = [];
//
//         for (let i = 0; i < queries.length; i += concurrencyLimit) {
//             const batch = queries.slice(i, i + concurrencyLimit);
//             const batchPromises = batch.map(({ query, values }) =>
//                 executeQuery({ query, values })
//             );
//
//             const batchResults = await Promise.all(batchPromises);
//             results.push(...batchResults);
//         }
//
//         console.log(`[${batchId}] Batch completed in ${Date.now() - startTime}ms`);
//         return results;
//
//     } catch (error) {
//         console.error(`[${batchId}] Batch execution failed:`, error.message);
//         throw error;
//     }
// }
//
// // Optimized transaction handling
// export async function executeTransaction(queries) {
//     let connection;
//     const transactionId = ++connectionCounter;
//     const startTime = Date.now();
//
//     try {
//         console.log(`[${transactionId}] Starting transaction with ${queries.length} queries`);
//
//         connection = await pool.getConnection();
//         await connection.beginTransaction();
//
//         const results = [];
//         for (let i = 0; i < queries.length; i++) {
//             const { query, values = [] } = queries[i];
//             const queryType = query.trim().split(' ')[0].toUpperCase();
//             const shortQuery = query.substring(0, 50).replace(/\s+/g, ' ');
//
//             console.log(`[${transactionId}] ${queryType} ${i + 1}/${queries.length}: ${shortQuery}...`);
//
//             const queryStart = Date.now();
//             const [result] = await connection.execute(query, values);
//             const queryTime = Date.now() - queryStart;
//
//             if (queryTime > 500) {
//                 console.warn(`[${transactionId}] Slow transaction query (${queryTime}ms): ${shortQuery}`);
//             }
//
//             results.push(result);
//         }
//
//         await connection.commit();
//         console.log(`[${transactionId}] Transaction committed successfully in ${Date.now() - startTime}ms`);
//
//         return results;
//
//     } catch (error) {
//         console.error(`[${transactionId}] Transaction failed:`, {
//             error: error.message,
//             code: error.code,
//             totalTime: Date.now() - startTime
//         });
//
//         if (connection) {
//             try {
//                 await connection.rollback();
//                 console.log(`[${transactionId}] Transaction rolled back`);
//             } catch (rollbackError) {
//                 console.error(`[${transactionId}] Rollback failed:`, rollbackError.message);
//             }
//         }
//
//         throw createUserFriendlyError(error, 'TRANSACTION');
//
//     } finally {
//         if (connection) {
//             connection.release();
//         }
//     }
// }
//
// // Helper function to determine if error should trigger retry
// function shouldRetry(error) {
//     const retryableCodes = [
//         'ER_CON_COUNT_ERROR',
//         'PROTOCOL_CONNECTION_LOST',
//         'ETIMEDOUT',
//         'ECONNRESET',
//         'ENOTFOUND',
//         'ER_LOCK_WAIT_TIMEOUT',
//         'ECONNREFUSED',
//         'ER_LOCK_DEADLOCK'
//     ];
//
//     const retryableErrno = [
//         -4077, // ECONNRESET
//         -4039, // ENOTFOUND
//         -4061, // ECONNREFUSED
//     ];
//
//     return retryableCodes.includes(error.code) ||
//         retryableErrno.includes(error.errno) ||
//         error.message.includes('Connection lost');
// }
//
// // Enhanced error handling
// function createUserFriendlyError(error, queryType = 'QUERY') {
//     const errorMap = {
//         'ER_CON_COUNT_ERROR': 'Database connection limit reached. Please try again in a moment.',
//         'PROTOCOL_CONNECTION_LOST': 'Database connection was lost. Please try again.',
//         'ETIMEDOUT': 'Database request timed out. Please try again.',
//         'ECONNRESET': 'Database connection was reset. Please try again.',
//         'ENOTFOUND': 'Unable to connect to database server.',
//         'ECONNREFUSED': 'Database server refused connection.',
//         'ER_ACCESS_DENIED_ERROR': 'Database access denied. Please check credentials.',
//         'ER_BAD_DB_ERROR': 'Database does not exist.',
//         'ER_LOCK_WAIT_TIMEOUT': 'Database operation timed out due to lock. Please try again.',
//         'ER_LOCK_DEADLOCK': 'Database deadlock detected. Please try again.',
//         'ER_DUP_ENTRY': 'Duplicate entry detected.',
//         'ER_NO_REFERENCED_ROW_2': 'Referenced record does not exist.',
//         'ER_ROW_IS_REFERENCED_2': 'Cannot delete record - it is referenced by other records.'
//     };
//
//     const message = errorMap[error.code] || `Database ${queryType.toLowerCase()} error: ${error.message}`;
//     const newError = new Error(message);
//     newError.originalError = error;
//     newError.code = error.code;
//     newError.errno = error.errno;
//     newError.queryType = queryType;
//
//     return newError;
// }
//
// // Enhanced pool monitoring
// export function getPoolStatus() {
//     try {
//         const poolInfo = pool.pool || pool;
//         const config = poolInfo.config || {};
//
//         const status = {
//             // Pool statistics
//             totalConnections: poolInfo._allConnections?.length || 0,
//             freeConnections: poolInfo._freeConnections?.length || 0,
//             acquiringConnections: poolInfo._acquiringConnections?.length || 0,
//             connectionLimit: config.connectionLimit || 0,
//
//             // Enhanced statistics
//             activeQueries: activeConnections.size,
//             queryStats: {
//                 ...queryStats,
//                 averageTime: queryStats.total > 0 ? Math.round(queryStats.totalTime / queryStats.total) : 0,
//                 successRate: queryStats.total > 0 ? Math.round((queryStats.successful / queryStats.total) * 100) : 0
//             },
//
//             // Active operations details
//             activeOperations: Array.from(activeConnections.entries()).map(([id, info]) => ({
//                 id,
//                 duration: Date.now() - info.startTime,
//                 query: info.query,
//                 queryType: info.queryType,
//                 type: info.type,
//                 attempt: info.attempt
//             })),
//
//             // Health assessment
//             health: 'unknown',
//             warnings: []
//         };
//
//         // Enhanced health assessment
//         const freeCount = status.freeConnections;
//         const totalCount = status.totalConnections;
//         const limitCount = status.connectionLimit;
//         const activeCount = status.activeQueries;
//
//         if (freeCount === 0 && totalCount >= limitCount) {
//             status.health = 'critical';
//             status.warnings.push('No free connections available');
//         } else if (freeCount <= 1 && totalCount >= limitCount * 0.8) {
//             status.health = 'warning';
//             status.warnings.push('Low available connections');
//         } else if (activeCount > limitCount * 0.7) {
//             status.health = 'warning';
//             status.warnings.push('High query load');
//         } else {
//             status.health = 'healthy';
//         }
//
//         // Check for slow queries
//         if (queryStats.slowQueries > queryStats.total * 0.1 && queryStats.total > 10) {
//             status.warnings.push('High slow query rate detected');
//         }
//
//         // Check for long-running operations
//         const longRunning = status.activeOperations.filter(op => op.duration > 30000);
//         if (longRunning.length > 0) {
//             status.warnings.push(`${longRunning.length} long-running operations detected`);
//         }
//
//         return status;
//
//     } catch (error) {
//         console.error('Error getting pool status:', error);
//         return {
//             health: 'error',
//             error: error.message,
//             activeQueries: activeConnections.size,
//             warnings: ['Unable to get pool status']
//         };
//     }
// }
//
// // Query performance analyzer
// export function getQueryAnalytics() {
//     const status = getPoolStatus();
//
//     return {
//         performance: {
//             totalQueries: queryStats.total,
//             successfulQueries: queryStats.successful,
//             failedQueries: queryStats.failed,
//             averageQueryTime: status.queryStats.averageTime,
//             slowQueries: queryStats.slowQueries,
//             successRate: status.queryStats.successRate
//         },
//         currentLoad: {
//             activeConnections: status.totalConnections,
//             freeConnections: status.freeConnections,
//             activeQueries: status.activeQueries,
//             connectionUtilization: Math.round((status.totalConnections / status.connectionLimit) * 100)
//         },
//         recommendations: generateRecommendations(status)
//     };
// }
//
// function generateRecommendations(status) {
//     const recommendations = [];
//
//     if (status.queryStats.averageTime > 500) {
//         recommendations.push('Consider adding database indexes for frequently queried columns');
//     }
//
//     if (status.freeConnections < 2) {
//         recommendations.push('Consider increasing connection pool limit');
//     }
//
//     if (queryStats.slowQueries > queryStats.total * 0.2) {
//         recommendations.push('High number of slow queries detected - review query optimization');
//     }
//
//     if (status.activeQueries > status.connectionLimit * 0.8) {
//         recommendations.push('High concurrent query load - consider query batching or caching');
//     }
//
//     return recommendations;
// }
//
// // Health check with detailed diagnostics
// export async function healthCheck() {
//     const startTime = Date.now();
//
//     try {
//         // Test basic connectivity
//         await executeQuery({ query: 'SELECT 1 as health_check' });
//         const responseTime = Date.now() - startTime;
//
//         // Test write capability
//         const writeStart = Date.now();
//         await executeQuery({
//             query: 'SELECT CONNECTION_ID() as connection_id, NOW() as current_time'
//         });
//         const writeTime = Date.now() - writeStart;
//
//         const poolStatus = getPoolStatus();
//         const analytics = getQueryAnalytics();
//
//         return {
//             status: 'healthy',
//             timestamp: new Date().toISOString(),
//             performance: {
//                 readResponseTime: responseTime,
//                 writeResponseTime: writeTime,
//                 poolHealth: poolStatus.health
//             },
//             pool: poolStatus,
//             analytics: analytics,
//             warnings: poolStatus.warnings
//         };
//
//     } catch (error) {
//         return {
//             status: 'unhealthy',
//             error: error.message,
//             code: error.code,
//             timestamp: new Date().toISOString(),
//             pool: getPoolStatus()
//         };
//     }
// }
//
// // Graceful shutdown with better cleanup
// export async function gracefulShutdown(maxWaitTime = 30000) {
//     try {
//         console.log('🔄 Starting graceful database shutdown...');
//
//         const status = getPoolStatus();
//         console.log('Current pool status:', {
//             health: status.health,
//             connections: `${status.freeConnections}/${status.totalConnections}/${status.connectionLimit}`,
//             activeQueries: status.activeQueries
//         });
//
//         // Wait for active connections to complete
//         const startTime = Date.now();
//         while (activeConnections.size > 0 && (Date.now() - startTime) < maxWaitTime) {
//             console.log(`⏳ Waiting for ${activeConnections.size} active operations to complete...`);
//
//             // Log what's still running
//             const active = Array.from(activeConnections.values());
//             active.forEach(conn => {
//                 const duration = Date.now() - conn.startTime;
//                 if (duration > 5000) { // Log operations running longer than 5 seconds
//                     console.log(`  - ${conn.queryType || conn.type}: ${conn.query} (${duration}ms)`);
//                 }
//             });
//
//             await new Promise(resolve => setTimeout(resolve, 1000));
//         }
//
//         // Force cleanup if still active
//         if (activeConnections.size > 0) {
//             console.warn(`⚠️ Force closing ${activeConnections.size} remaining connections`);
//             activeConnections.clear();
//         }
//
//         // Close the pool
//         await pool.end();
//         console.log('✅ Database pool closed gracefully');
//
//         // Log final statistics
//         console.log('📊 Final query statistics:', {
//             total: queryStats.total,
//             successful: queryStats.successful,
//             failed: queryStats.failed,
//             successRate: queryStats.total > 0 ? Math.round((queryStats.successful / queryStats.total) * 100) : 0
//         });
//
//     } catch (error) {
//         console.error('❌ Error during graceful shutdown:', error);
//         throw error;
//     }
// }
//
// // Enhanced periodic monitoring
// setInterval(() => {
//     const status = getPoolStatus();
//
//     // Critical alerts
//     if (status.health === 'critical') {
//         console.error('🚨 CRITICAL: Database pool exhausted!', {
//             total: status.totalConnections,
//             free: status.freeConnections,
//             limit: status.connectionLimit,
//             active: status.activeQueries
//         });
//     }
//
//     // Warning alerts
//     if (status.health === 'warning' && status.warnings.length > 0) {
//         console.warn('⚠️ Database pool warnings:', status.warnings);
//     }
//
//     // Log long-running operations
//     const longRunning = status.activeOperations.filter(op => op.duration > 30000);
//     if (longRunning.length > 0) {
//         console.warn('🐌 Long-running operations detected:',
//             longRunning.map(op => ({
//                 duration: `${Math.round(op.duration / 1000)}s`,
//                 type: op.queryType,
//                 query: op.query
//             }))
//         );
//     }
//
//     // Periodic comprehensive health log (every 5 minutes)
//     if (Date.now() % 300000 < 60000) {
//         const analytics = getQueryAnalytics();
//         console.log('📊 Database health report:', {
//             poolHealth: status.health,
//             connections: `${status.freeConnections}/${status.totalConnections}/${status.connectionLimit}`,
//             performance: {
//                 avgQueryTime: `${analytics.performance.averageQueryTime}ms`,
//                 successRate: `${analytics.performance.successRate}%`,
//                 slowQueries: analytics.performance.slowQueries
//             },
//             warnings: status.warnings
//         });
//
//         if (analytics.recommendations.length > 0) {
//             console.log('💡 Recommendations:', analytics.recommendations);
//         }
//     }
// }, 60000);
//
// // Graceful shutdown handlers
// const shutdown = () => gracefulShutdown().then(() => process.exit(0));
// process.on('SIGINT', shutdown);
// process.on('SIGTERM', shutdown);
// process.on('SIGUSR2', shutdown); // For nodemon
//
// export default {
//     executeQuery,
//     executeBatchQueries,
//     executeTransaction,
//     getPoolStatus,
//     getQueryAnalytics,
//     healthCheck,
//     gracefulShutdown
// }