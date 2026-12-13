/**
 * Firestore Security Rules Specification Tests (Dirty Dozen Verification)
 */
export interface TestPayloadCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: TestPayloadCase[] = [
  { id: 1, name: 'Self-Admin Escalation on Create', collection: 'users/u1', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
  { id: 2, name: 'Shadow Field Injection on Project', collection: 'projects/p1', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified Email Spoof', collection: 'projects/p1', operation: 'update', expectedResult: 'PERMISSION_DENIED' },
  { id: 4, name: 'PII Cross-Read', collection: 'users/u1/private/info', operation: 'get', expectedResult: 'PERMISSION_DENIED' },
  { id: 5, name: 'Direct Approved Project Creation', collection: 'projects/p1', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
  { id: 6, name: 'Author Impersonation', collection: 'projects/p1', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
  { id: 7, name: 'Immutable Field Mutation', collection: 'projects/p1', operation: 'update', expectedResult: 'PERMISSION_DENIED' },
  { id: 8, name: 'Fake Client Timestamp', collection: 'projects/p1', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
  { id: 9, name: 'Denial of Wallet Oversized String', collection: 'projects/p1', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
  { id: 10, name: 'ID Poisoning', collection: 'projects/bad$id', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
  { id: 11, name: 'Cross-User Message Tampering', collection: 'messages/m1', operation: 'update', expectedResult: 'PERMISSION_DENIED' },
  { id: 12, name: 'Orphaned Message Creation', collection: 'messages/m1', operation: 'create', expectedResult: 'PERMISSION_DENIED' },
];
