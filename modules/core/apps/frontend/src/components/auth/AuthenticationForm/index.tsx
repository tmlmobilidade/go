'use client';

import { EnvironmentTag, Label, Section, Surface } from '@tmlmobilidade/go-ui-components';
import { Button, keepUrlParams, TMLogoDark, TMLogoLight, WhenMode } from '@tmlmobilidade/ui';
import { type PropsWithChildren, type SubmitEvent } from 'react';

import styles from './styles.module.css';

/* * */

interface AuthenticationFormProps {
	description: string
	footerLabel: string
	footerUrl: string
	loading: boolean
	onSubmit: () => Promise<void>
	submitDisabled: boolean
	submitLabel: string
	title: string
}

/* * */

export function AuthenticationForm({ children, description, footerLabel, footerUrl, loading, onSubmit, submitDisabled, submitLabel, title }: PropsWithChildren<AuthenticationFormProps>) {
	//

	//
	// A. Handle actions

	const handleFooterClick = () => {
		window.location.href = keepUrlParams(footerUrl);
	};

	const handleSubmit = async (event?: SubmitEvent<HTMLFormElement>) => {
		event?.preventDefault();
		await onSubmit();
	};

	//
	// B. Render components

	return (
		<div className={styles.root}>
			<Surface>
				<Section>

					<div className={styles.header}>
						<div className={styles.headerContent}>
							<Label size="lg">{title}</Label>
							<Label>{description}</Label>
							<EnvironmentTag />
						</div>
						<div className={styles.headerLogo}>
							<WhenMode dark={<TMLogoDark />} light={<TMLogoLight />} />
						</div>
					</div>

					<form className={styles.form} onSubmit={handleSubmit}>

						{children}

						<div className={styles.formFooter}>
							<span
								className={styles.formFooterLink}
								onClick={handleFooterClick}
								style={{ cursor: 'pointer' }}
							>
								{footerLabel}
							</span>
							<Button
								disabled={submitDisabled}
								label={submitLabel}
								loading={loading}
								type="submit"
								variant="primary"
							/>
						</div>

					</form>

				</Section>
			</Surface>
		</div>
	);
}
