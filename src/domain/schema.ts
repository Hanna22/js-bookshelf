import { z } from 'zod';

// Zod would otherwise try to compile code, which the content policy of the page forbids.
// This has to run before the first schema is made, so schemas import zod from here.
z.config({ jitless: true });

export { z };
