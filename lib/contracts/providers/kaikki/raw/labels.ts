import { z } from 'zod';
import { text } from './text';
export const labels = z.array(text).max(500).default([]);
export type Labels = z.infer<typeof labels>;
