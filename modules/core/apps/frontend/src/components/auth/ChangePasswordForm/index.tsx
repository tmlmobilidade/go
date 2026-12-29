'use client';

import { AuthenticationForm } from '@/components/auth/AuthenticationForm'; import { IconCheck, IconX } from '@tabler/icons-react'; import { API_REGISTRY, PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries'; import { type AuthChangePasswordRequest, passwordRequirementsConditions, passwordRequirementsKeys, PasswordRequirementsSchema } from '@tmlmobilidade/go-core-pckg-types'; import { type Session } from '@tmlmobilidade/go-types-core'; import { fetchApiData, PasswordInput, TextInput, useHandleAction, useQueryState } from '@tmlmobilidade/ui';
import { Label, Section, Surface } from '@tmlmobilidade/go-ui-components';
import { useToast } from '@tmlmobilidade/ui';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

/* * */

interface PasswordRequirement {
	_id: string
	message: string
	valid: boolean
}

/* * */

export function ChangePasswordForm() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const [tokenValue] = useQueryState('token');
	const [emailValue] = useQueryState('email');

	const [passwordValue, setPasswordValue] = useState('');
	const [confirmPasswordValue, setConfirmPasswordValue] = useState('');

	const [isFormSubmitted, setIsFormSubmitted] = useState(false);

	//
	// B. Transform data

	const validationErrors: PasswordRequirement[] = useMemo(() => {
		// Setup an array of requirements
		const passwordRequirements: PasswordRequirement[] = passwordRequirementsKeys.map(key => ({
			_id: key,
			message: t(`unauthenticated:ChangePasswordForm.password_requirements.${key}`, '', { value: passwordRequirementsConditions[key] }),
			valid: true,
		}));
		// Validate the password
		const validationResult = PasswordRequirementsSchema.safeParse(passwordValue);
		// Populate the requirements with the validation result
		validationResult.error?.issues.forEach((issue) => {
			const requirement = passwordRequirements.find(requirement => requirement._id === issue.message);
			if (requirement) requirement.valid = false;
		});
		// Validate the confirm password
		passwordRequirements.push({
			_id: 'mismatch',
			message: t('unauthenticated:ChangePasswordForm.password_requirements.mismatch'),
			valid: confirmPasswordValue === passwordValue,
		});
		// Return the requirements
		return passwordRequirements;
	}, [t, passwordValue, confirmPasswordValue]);

	const isDisabled = useMemo(() => {
		return validationErrors.some(error => !error.valid);
	}, [validationErrors]);

	//
	// C. Handle actions

	useEffect(() => {
		// Skip if the token is present
		if (tokenValue) return;
		// Otherwise, redirect to the login page
		window.location.href = PAGE_REGISTRY.core.LOGIN_LIST;
	}, [tokenValue]);

	const { action: handleChangePassword, isLoading: isChangingPassword } = useHandleAction({
		fetchFn: async () => await fetchApiData<Session, AuthChangePasswordRequest>({
			body: { password: passwordValue, token: tokenValue },
			method: 'POST',
			url: API_REGISTRY.core.AUTH_CHANGE_PASSWORD,
		}),
		onError: ({ message }) => {
			useToast.error({
				message: message ?? t('unauthenticated:ChangePasswordForm.error_message.description'),
				title: t('unauthenticated:ChangePasswordForm.error_message.title'),
			});
		},
		onSuccess: async () => {
			// Show the success message
			setIsFormSubmitted(true);
			// Wait for a few seconds before redirecting to login page
			await new Promise(resolve => setTimeout(resolve, 3_000));
			window.location.href = PAGE_REGISTRY.core.LOGIN_LIST;
		},
	});

	//
	// D. Render components

	if (isFormSubmitted) {
		return (
			<Surface style={{ maxWidth: 550 }}>
				<Section gap="sm">
					<Label size="lg">{t('unauthenticated:ChangePasswordForm.success.title')}</Label>
					<Label>{t('unauthenticated:ChangePasswordForm.success.description')}</Label>
					<Label variant="muted">{t('unauthenticated:ChangePasswordForm.success.footnote')}</Label>
				</Section>
			</Surface>
		);
	}

	return (
		<AuthenticationForm
			description={t('unauthenticated:ChangePasswordForm.description')}
			footerLabel={t('unauthenticated:ChangePasswordForm.footer.label')}
			footerUrl={PAGE_REGISTRY.core.LOGIN_LIST}
			loading={isChangingPassword}
			onSubmit={handleChangePassword}
			submitDisabled={isDisabled}
			submitLabel={t('unauthenticated:ChangePasswordForm.submit.label')}
			title={t('unauthenticated:ChangePasswordForm.title')}
		>
			<TextInput
				key="email"
				value={emailValue}
				disabled
				readOnly
			/>
			<PasswordInput
				key="password"
				disabled={isChangingPassword}
				onChange={e => setPasswordValue(e.target.value)}
				placeholder={t('unauthenticated:ChangePasswordForm.fields.password.placeholder')}
				value={passwordValue}
			/>
			<PasswordInput
				key="password-confirm"
				disabled={isChangingPassword}
				onChange={e => setConfirmPasswordValue(e.target.value)}
				placeholder={t('unauthenticated:ChangePasswordForm.fields.confirm_password.placeholder')}
				value={confirmPasswordValue}
			/>
			<div className={styles.passwordRequirements}>
				{validationErrors.map((error, index) => (
					<div key={index} className={styles.passwordRequirementValue} data-valid={error.valid}>
						{error.valid ? <IconCheck /> : <IconX />}
						{error.message}
					</div>
				))}
			</div>
		</AuthenticationForm>
	);
}
