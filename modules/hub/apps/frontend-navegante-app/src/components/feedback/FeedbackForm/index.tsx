'use client';

import { BottomSheet } from '@/components/common/bottom-sheet/BottomSheet';
import { type FeedbackEntityType, type FeedbackReasonCategory, getFeedbackReasonCategories, getFeedbackReasonGroups } from '@/components/feedback/feedback-config';
import { FeedbackTrigger } from '@/components/feedback/FeedbackButton';
import { FeedbackImprovementPrompt } from '@/components/feedback/FeedbackForm/components/FeedbackImprovement';
import { FeedbackMoodSelector } from '@/components/feedback/FeedbackForm/components/FeedbackMoodSelector';
import { FeedbackReasonCategories } from '@/components/feedback/FeedbackForm/components/FeedbackReasonCategories';
import { FeedbackReasonOptions } from '@/components/feedback/FeedbackForm/components/FeedbackReasonOptions';
import { FeedbackSubmitButton } from '@/components/feedback/FeedbackForm/components/FeedbackSubmitButton';
import { FeedbackThankYou } from '@/components/feedback/FeedbackForm/components/FeedbackThankYou';
import { useFeedbackCooldown } from '@/components/feedback/use-feedback-cooldown';
import { useBottomSheet } from '@/hooks/bottom-sheet/useBottomSheet';
import { type FeedbackSheetView, getFeedbackBackTarget, getFeedbackReasonSelectionTarget, hasFeedbackTarget, shouldShowFeedbackTrigger } from '@/utils/feedback/navigation';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PublicFeedbackV2Reason, type PublicFeedbackV2Submission } from '@tmlmobilidade/go-types-hub';
import { AlertMessage, fetchApiData } from '@tmlmobilidade/ui';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

/* * */

interface FeedbackFormProps {
	agencyId?: string
	entityId?: string
	entityType?: FeedbackEntityType
}

const FEEDBACK_ENDPOINT = API_REGISTRY.hub.FEEDBACK_LIST;

/* * */

export function FeedbackForm({ agencyId, entityId, entityType = 'line' }: FeedbackFormProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { activeBottomSheetSnap } = useBottomSheet();

	const [activeCategory, setActiveCategory] = useState<FeedbackReasonCategory | null>(null);
	const [activeView, setActiveView] = useState<FeedbackSheetView>('mood');
	const [comment, setComment] = useState('');
	const [isFeedbackSheetOpen, setIsFeedbackSheetOpen] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [hasSubmissionError, setHasSubmissionError] = useState(false);
	const [selectedReasonValues, setSelectedReasonValues] = useState<PublicFeedbackV2Reason[]>([]);
	const [selectedMood, setSelectedMood] = useState<null | PublicFeedbackV2Submission['mood']>(null);
	const [triggerPortalRoot, setTriggerPortalRoot] = useState<HTMLElement | null>(null);

	const reasonCategories: readonly FeedbackReasonCategory[] = getFeedbackReasonCategories(entityType);
	const reasonGroups = getFeedbackReasonGroups(
		entityType,
		category => t(`default:feedback.categories.${category}`),
		reasonId => t(`default:feedback.reasons.${reasonId}`),
	);
	const activeReasonGroup = activeCategory ? reasonGroups[activeCategory] : null;
	const feedbackCooldown = useFeedbackCooldown(entityType, entityId);
	const isTriggerVisible = shouldShowFeedbackTrigger(activeBottomSheetSnap.snapPoint, isFeedbackSheetOpen, feedbackCooldown.isCoolingDown);
	const sheetTitle = activeView === 'categories'
		? t(selectedMood === 'unhappy' ? 'default:feedback.form.categories_unhappy_title' : 'default:feedback.form.categories_happy_title')
		: activeView === 'reasons'
			? activeReasonGroup?.heading ?? t('default:feedback.form.title')
			: t('default:feedback.form.title');
	const canNavigateBack = activeView === 'categories' || activeView === 'reasons';
	const canSubmitReasons = (selectedReasonValues.length > 0 || comment.trim().length > 0) && !isSubmitting;

	//
	// B. Handle actions

	const resetFeedbackForm = () => {
		setActiveCategory(null);
		setActiveView('mood');
		setHasSubmissionError(false);
		setIsFeedbackSheetOpen(false);
		setIsSubmitting(false);
		setSelectedMood(null);
		setSelectedReasonValues([]);
		setComment('');
	};

	const openReasonSelection = () => {
		const nextView = getFeedbackReasonSelectionTarget(reasonCategories.length);

		if (nextView === 'reasons' && reasonCategories[0]) {
			setActiveCategory(reasonCategories[0]);
		}

		setActiveView(nextView);
	};

	const handleBack = () => {
		const nextView = getFeedbackBackTarget(activeView, reasonCategories.length);
		if (!nextView) return;

		if (nextView === 'categories') {
			setActiveCategory(null);
			setActiveView(nextView);
			return;
		}

		setActiveCategory(null);
		setActiveView(nextView);
		setSelectedReasonValues([]);
		setComment('');
	};

	const handleSelectCategory = (category: FeedbackReasonCategory) => {
		setActiveCategory(category);
		setSelectedReasonValues([]);
		setComment('');
		setActiveView('reasons');
	};

	const handleSelectUnhappy = () => {
		setSelectedMood('unhappy');
		openReasonSelection();
	};

	const submitFeedback = async (feedbackMood: null | PublicFeedbackV2Submission['mood'], feedbackReasonValues: PublicFeedbackV2Reason[]) => {
		if (!entityId || !feedbackMood || isSubmitting) return;
		if (entityType === 'line' && !agencyId) return;

		const commonPayload = {
			comment: comment.trim() || undefined,
			entity_id: entityId,
			mood: feedbackMood,
			reasons: feedbackReasonValues,
			schema_version: 'v2',
		} as const;

		const payload: PublicFeedbackV2Submission = entityType === 'line'
			? { ...commonPayload, agency_id: agencyId, entity_type: 'line' }
			: { ...commonPayload, entity_type: 'stop' };

		setHasSubmissionError(false);
		setIsSubmitting(true);

		const response = await fetchApiData<null, PublicFeedbackV2Submission>({
			body: payload,
			credentials: 'omit',
			method: 'POST',
			url: FEEDBACK_ENDPOINT,
		});

		if (response.error) {
			setHasSubmissionError(true);
		} else {
			feedbackCooldown.startCooldown();
			setActiveView('thank-you');
		}

		setIsSubmitting(false);
	};

	//
	// C. Setup effects

	useEffect(() => {
		setTriggerPortalRoot(document.body);
	}, []);

	//
	// D. Render components

	if (!hasFeedbackTarget(entityType, entityId, agencyId)) return null;

	return (
		<>
			{triggerPortalRoot && isTriggerVisible && createPortal(
				<FeedbackTrigger className={styles.trigger} onClick={() => setIsFeedbackSheetOpen(true)} />,
				triggerPortalRoot,
			)}

			<BottomSheet
				accessibleTitle={sheetTitle}
				layer="foreground"
				modality="modal"
				onBack={canNavigateBack ? handleBack : undefined}
				onClose={resetFeedbackForm}
				opened={isFeedbackSheetOpen}
				size="fit"
				syncSnapState={false}
				title={sheetTitle}
			>
				{activeView === 'mood' && (
					<div className={styles.moodView}>
						<FeedbackMoodSelector
							onSelectHappy={() => setSelectedMood('happy')}
							onSelectUnhappy={handleSelectUnhappy}
							selectedMood={selectedMood}
						>
							{selectedMood === 'happy' && (
								<FeedbackImprovementPrompt onClick={openReasonSelection} />
							)}
						</FeedbackMoodSelector>

						{selectedMood === 'happy' && (
							<FeedbackSubmitButton
								disabled={isSubmitting}
								onClick={() => void submitFeedback(selectedMood, selectedReasonValues)}
							/>
						)}
					</div>
				)}

				{activeView === 'categories' && (
					<FeedbackReasonCategories
						entityType={entityType}
						onSelect={handleSelectCategory}
					/>
				)}

				{activeView === 'reasons' && activeCategory && (
					<FeedbackReasonOptions
						category={activeCategory}
						comment={comment}
						entityType={entityType}
						onChange={setSelectedReasonValues}
						onCommentChange={setComment}
						selectedValues={selectedReasonValues}
					/>
				)}

				{activeView === 'thank-you' && <FeedbackThankYou />}

				{hasSubmissionError && (
					<div className={styles.error} role="alert">
						<AlertMessage title={t('default:feedback.form.submit_error')} variant="danger" raised />
					</div>
				)}

				{activeView === 'reasons' && (
					<div className={styles.submitFooter}>
						<FeedbackSubmitButton
							disabled={!canSubmitReasons}
							onClick={() => void submitFeedback(selectedMood, selectedReasonValues)}
						/>
					</div>
				)}
			</BottomSheet>
		</>
	);

	//
}
