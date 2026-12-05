import { feature } from './feature';
import { z } from 'zod';
export const labelFeature = <const T extends [string, ...string[]]>(values: T) =>
	feature(z.enum(values));
