import { type ConsolaInstance, consola } from "consola";

/**
 * 프로젝트 표준 로거. console.* 대신 항상 이걸 쓴다.
 * - 서버/브라우저 동일 API
 * - 나중에 pino 등 서버 수집기로 교체할 때 이 모듈만 갈아끼우면 됨 (consumer 그대로)
 * - 태그된 child 로거가 필요하면 `logger.withTag("feature-name")` 사용
 */
export const logger: ConsolaInstance = consola;

export type { ConsolaInstance } from "consola";
