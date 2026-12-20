/* * */

import { type LanguageTag } from '@tmlmobilidade/go-types-shared';
import { type SendMailOptions } from 'nodemailer';

export interface EmailLocalizationProps {
	i18n?: LanguageTag
}

export interface SendEmailProps<T> {
	attachments?: SendMailOptions['attachments']
	data: T
	i18n?: LanguageTag
	to: string | string[]
}
