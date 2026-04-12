import { z } from 'zod';

/**
 * 💡 THE PROBLEM: STRUCTURAL TYPING
 * In TypeScript, if two types look the same (e.g., both are strings), 
 * TS lets you swap them. This leads to bugs like:
 * `deleteUser(orderId)` // Oops! Both are just strings.
 */

// 1. Define our "Branded" Schemas
// The .brand<T>() method adds a unique "tag" to the type at compile-time.
const UserIdSchema = z.uuid().brand<'UserId'>();
const OrderIdSchema = z.string().min(10).brand<'OrderId'>();

// 2. Extract the Types
// These are no longer just "string". They are "string & { __brand: 'UserId' }"
type UserId = z.infer<typeof UserIdSchema>;
type OrderId = z.infer<typeof OrderIdSchema>;

/**
 * 3. The "Secure" Business Logic
 * These functions now REFUSE to accept the wrong kind of string.
 */
function getUserAccount(id: UserId) {
  console.log(`🔍 Fetching account for User: ${id}`);
}

function cancelOrder(id: OrderId) {
  console.log(`📦 Cancelling Order: ${id}`);
}

// --- RUNNING THE EXPERIMENT ---

function run() {
  // A. Create valid IDs through the "Gateway" (Zod)
  const rawUserId = '550e8400-e29b-41d4-a716-446655440000';
  const rawOrderId = 'ORDER-123456789';

  // We MUST parse them to get the "Branded" type
  const userId = UserIdSchema.parse(rawUserId);
  const orderId = OrderIdSchema.parse(rawOrderId);

  console.log('--- Valid Usage ---');
  getUserAccount(userId); // ✅ Works!
  cancelOrder(orderId);   // ✅ Works!

  console.log('\n--- Compile-Time Safety ---');
  
  /**
   * UNCOMMENT THE LINES BELOW TO SEE TYPESCRIPT ERRORS:
   * (The code won't even compile because a UserId is NOT an OrderId)
   */
  
  // @ts-expect-error - "UserId" is not assignable to "OrderId"
  cancelOrder(userId); 
  
  // @ts-expect-error - A raw string is not a "UserId"
  getUserAccount("some-random-string");

  console.log('✅ Success: TypeScript successfully blocked us from swapping IDs!');
  
  // B. Runtime Validation
  console.log('\n--- Runtime Validation ---');
  try {
    // This fails because it's not a UUID, even if we try to cast it
    UserIdSchema.parse('not-a-uuid');
  } catch (err) {
    console.error('❌ Runtime blocked invalid ID format.');
  }
}

run();
