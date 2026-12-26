export interface LandingAgencyBannerSource {
	name?: string
	short_name?: string
}

/** Banner text: short name, then agency name, then the agency id. */
export function landingAgencyBannerLabel(agency: LandingAgencyBannerSource | undefined, agencyId: string): string {
	const shortName = agency?.short_name?.trim();
	if (shortName) return shortName;
	const name = agency?.name?.trim();
	if (name) return name;
	return agencyId;
}

/** Initials stay based on the agency name, then the agency id. */
export function landingAgencyInitialsSource(agency: LandingAgencyBannerSource | undefined, agencyId: string): string {
	const name = agency?.name?.trim();
	if (name) return name;
	return agencyId;
}
