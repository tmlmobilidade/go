/* * */

import { z } from 'zod';

import { RawApexTransactionBaseSchema } from '../raw-apex-transaction-base.js';

/* * */

export const RawApexTransactionBankingTapV40PayloadSchema = z.object({
	mac: z.object({
		aseCounterValue: z.number(),
		binaryDataMask: z.number(),
		fullMacFlag: z.number(),
		interruptedStatus: z.number(),
		macVersion: z.number(),
		raw: z.string(),
		samModel: z.number(),
		samSerialNumber: z.number(),
		samTypeVersion: z.number(),
		samWorkingMode: z.number(),
		transactionCounter: z.number(),
	}),
	operatorInfo: z.object({
		channelID: z.string(),
		deviceID: z.string(),
		networkID: z.string(),
		operatorLongID: z.string(),
	}),
	serviceInfo: z.object({
		blockID: z.string().nullable().default(null),
		dutyID: z.string().nullable().default(null),
		journeyID: z.string().nullable().default(null),
		lineLongID: z.string().nullable().default(null),
		onBehalfOfOperatorLongID: z.string(),
		outOfBoundsType: z.number(),
		patternLongID: z.string().nullable().default(null),
		stopLongID: z.string(),
		validatorID: z.number(),
		vehicleID: z.number(),
	}),
	tapInInfo: z.object({
		bankingTapID: z.string().nullable().default(null),
		bankingToken: z.string().nullable().default(null),
		cardBrand: z.number().nullable().default(null),
		cardPan: z.string().nullable().default(null),
		groupDimension: z.number(),
		productLongID: z.string(),
	}),
	transactionInfo: z.object({
		apexTransactionType: z.literal(20),
		apexTransactionVersion: z.literal('4.0'),
		transactionDate: z.string(),
		transactionGroupId: z.string(),
		transactionId: z.string(),
	}),
	versionInfo: z.object({
		actionListsVersion: z.string(),
		apexVersion: z.string(),
		commercialOfferVersion: z.string(),
		networkVersion: z.string(),
		technicalParametersVersion: z.string(),
		vivaVersion: z.string(),
	}),
});

export type RawApexTransactionBankingTapV40Payload = z.infer<typeof RawApexTransactionBankingTapV40PayloadSchema>;

/* * */

export const RawApexTransactionBankingTapV40Schema = RawApexTransactionBaseSchema.extend({
	payload: RawApexTransactionBankingTapV40PayloadSchema,
	version: z.literal('banking-tap-4.0'),
});

export type RawApexTransactionBankingTapV40 = z.infer<typeof RawApexTransactionBankingTapV40Schema>;
