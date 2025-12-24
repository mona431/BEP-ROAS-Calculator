import { z } from 'zod';
import { insertCalculationSchema, calculations } from './schema';

export const api = {
  calculations: {
    create: {
      method: 'POST' as const,
      path: '/api/calculations',
      input: insertCalculationSchema,
      responses: {
        201: z.custom<typeof calculations.$inferSelect>(),
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/calculations',
      responses: {
        200: z.array(z.custom<typeof calculations.$inferSelect>()),
      },
    },
  },
};
