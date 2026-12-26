'use client';

import { useCallback, useRef, useState } from 'react';

/* * */

const HOVER_CLOSE_DELAY_MS = 120;

export function useInteractiveMapPopup<T>() {
	const [activeFeature, setActiveFeature] = useState<null | T>(null);
	const [dropdownHovered, setDropdownHovered] = useState(false);
	const dropdownHoveredRef = useRef(false);
	const closeTimerRef = useRef<null | ReturnType<typeof setTimeout>>(null);

	const clearCloseTimer = useCallback(() => {
		if (closeTimerRef.current !== null) {
			clearTimeout(closeTimerRef.current);
			closeTimerRef.current = null;
		}
	}, []);

	const scheduleClose = useCallback((resetTimer = true) => {
		if (!resetTimer && closeTimerRef.current !== null) return;

		clearCloseTimer();
		closeTimerRef.current = setTimeout(() => {
			closeTimerRef.current = null;
			if (!dropdownHoveredRef.current) setActiveFeature(null);
		}, HOVER_CLOSE_DELAY_MS);
	}, [clearCloseTimer]);

	const showFeature = useCallback((feature: T) => {
		clearCloseTimer();
		setActiveFeature(feature);
	}, [clearCloseTimer]);

	const handleMapMiss = useCallback(() => {
		scheduleClose(false);
	}, [scheduleClose]);

	const dropdownPointerHandlers = {
		onMouseEnter: () => {
			clearCloseTimer();
			dropdownHoveredRef.current = true;
			setDropdownHovered(true);
		},
		onMouseLeave: () => {
			dropdownHoveredRef.current = false;
			setDropdownHovered(false);
			scheduleClose();
		},
	};

	const popupOpen = activeFeature !== null || dropdownHovered;

	return {
		activeFeature,
		dropdownHovered,
		dropdownPointerHandlers,
		handleMapMiss,
		popupOpen,
		showFeature,
	};
}