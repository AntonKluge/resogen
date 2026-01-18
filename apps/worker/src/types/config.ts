export interface WorkerConfig {
  serverUrl: string;
  apiKey: string;
  pingInterval: number;
  reconnectInterval: number;
  maxReconnectAttempts: number;
}
