import { z } from 'zod';

/**
 * RFC 7807 Standard Error Response
 * This is the industry standard for "Problem Details for HTTP APIs".
 * It makes errors machine-readable and easy for frontends to parse.
 */
interface ProblemDetails {
  type: string;     // A URI reference that identifies the problem type
  title: string;    // A short, human-readable summary of the problem type
  status: number;   // The HTTP status code
  detail?: string;  // A human-readable explanation specific to this occurrence
  instance?: string; // A URI reference for this specific occurrence
  errors?: Array<{ field: string; message: string }>; // Extension for validation errors
}

// 1. Define specific schemas for different Event Types
const UserCreatedSchema = z.object({
  type: z.literal('USER_CREATED'),
  payload: z.object({
    userId: z.uuid(),
    email: z.email(),
    role: z.enum(['admin', 'user']),
  }),
});

const PaymentSuccessSchema = z.object({
  type: z.literal('PAYMENT_SUCCESS'),
  payload: z.object({
    transactionId: z.string().min(10),
    amount: z.number().positive(),
    currency: z.string().length(3),
  }),
});

// 2. The "Discriminated Union" - The Gateway Schema
// This single schema can route and validate ANY of the events above
const GatewayEventSchema = z.discriminatedUnion('type', [
  UserCreatedSchema,
  PaymentSuccessSchema,
]);

type GatewayEvent = z.infer<typeof GatewayEventSchema>;

/**
 * 3. The RFC 7807 Error Formatter
 * Converts raw Zod errors into a standardized "Problem Details" object.
 */
function formatZodError(error: z.ZodError): ProblemDetails {
  return {
    type: 'https://api.example.com/probs/validation-error',
    title: 'Your request parameters didn\'t validate.',
    status: 400,
    detail: 'The provided event payload was malformed or missing required fields.',
    errors: error.issues.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    })),
  };
}

/**
 * 4. The "Gateway" Mock Handler
 */
async function handleGatewayRequest(rawInput: unknown) {
  console.log('--- Processing Request ---');
  
  const result = GatewayEventSchema.safeParse(rawInput);

  if (!result.success) {
    const rfcError = formatZodError(result.error);
    console.error('❌ Validation Failed (RFC 7807):', JSON.stringify(rfcError, null, 2));
    return;
  }

  // 5. Exhaustive Type Guarding
  // Because we used discriminatedUnion, TypeScript knows EXACTLY what the payload is
  const event = result.data;
  
  switch (event.type) {
    case 'USER_CREATED':
      console.log(`✅ Success: Provisioning user ${event.payload.email} (${event.payload.userId})`);
      break;
    case 'PAYMENT_SUCCESS':
      console.log(`✅ Success: Processing payment of ${event.payload.amount} ${event.payload.currency}`);
      break;
  }
}

// --- RUNNING THE EXPERIMENT ---

async function run() {
  // Scenario A: Valid User Event
  await handleGatewayRequest({
    type: 'USER_CREATED',
    payload: {
      userId: '550e8400-e29b-41d4-a716-446655440000',
      email: 'staff@example.com',
      role: 'admin',
    },
  });

  // Scenario B: Invalid Payment Event (Wrong currency length, negative amount)
  await handleGatewayRequest({
    type: 'PAYMENT_SUCCESS',
    payload: {
      transactionId: 'TX123',
      amount: -50.0,
      currency: 'US-DOLLAR', // Too long
    },
  });

  // Scenario C: Unknown Event Type (The Union catches this immediately)
  await handleGatewayRequest({
    type: 'ORDER_SHIPPED',
    payload: { id: 1 },
  });
}

run();
