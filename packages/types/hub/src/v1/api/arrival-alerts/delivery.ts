/* * */

import { WebhookDeliverySchema } from '@tmlmobilidade/go-types-webhooks';
import { z } from 'zod';

import { ArrivalEventSchema } from './event.js';

/* * */

export const ArrivalDeliverySchema = WebhookDeliverySchema.extend({ event: ArrivalEventSchema });

export type ArrivalDelivery = z.infer<typeof ArrivalDeliverySchema>;
