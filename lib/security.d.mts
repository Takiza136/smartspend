export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean;
export function hashPassword(password: string): Promise<string>;
export function verifyPassword(password: string, storedHash: string): Promise<boolean>;
export function generateSessionToken(): string;
export function hashSessionToken(token: string): Promise<string>;
