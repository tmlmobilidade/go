'use client';

/* * */

import { IconAlertTriangle, IconBeach, IconBook, IconBuildings, IconBus, IconCalendarEvent, IconCalendarStar, IconClock, IconDeviceSim, IconFileCertificate, IconFileCheck, IconFlag2, IconHome, IconKey, IconLayoutCollage, IconListCheck, IconNews, IconNote, IconRocket, IconRoute, IconSchool, IconSitemap, IconSpeakerphone, IconTicket, IconTopologyStar3, IconUser } from '@tabler/icons-react';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Permission } from '@tmlmobilidade/go-types-permissions';
import { type JSX } from 'react';

import { i18nResourceKeysPtShared } from '../../i18n/resources';

/* * */

export interface SidebarNavigationGroupType {
	_id: keyof typeof i18nResourceKeysPtShared.shared.components.sidebar.SidebarGroups
	items: SidebarNavigationGroupItemType[]
}

export interface SidebarNavigationGroupItemType {
	_id: keyof typeof i18nResourceKeysPtShared.shared.components.sidebar.Sidebar
	href: string
	icon: JSX.Element
	permissions: readonly Permission[]
}

/* * */

export const sidebarNavigationGroups = [
	{
		_id: 'overview',
		items: [
			{
				_id: 'home',
				href: PAGE_REGISTRY.core.HOME_LIST,
				icon: <IconHome />,
				permissions: [
					{ action: 'read_links', scope: 'home' },
					{ action: 'read_wiki', scope: 'home' },
				],
			},
			{
				_id: 'performance',
				href: PAGE_REGISTRY.performance.BASE,
				icon: <IconRocket />,
				permissions: [{ action: 'read', scope: 'performance' }],
			},
			{
				_id: 'reference',
				href: `${PAGE_REGISTRY.root.BASE}/hub/docs`,
				icon: <IconBook />,
				permissions: [],
			},
		],
	},
	{
		_id: 'operation',
		items: [
			{
				_id: 'alerts',
				href: PAGE_REGISTRY.operation.ALERTS_LIST,
				icon: <IconAlertTriangle />,
				permissions: [{ action: 'read', resources: { agency_ids: [], reference_types: [] }, scope: 'alerts' }],
			},
			{
				_id: 'gtfs_validations',
				href: PAGE_REGISTRY.operation.GTFS_VALIDATIONS_LIST,
				icon: <IconFileCheck />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'gtfs_validations' }],
			},
			{
				_id: 'plans',
				href: PAGE_REGISTRY.operation.PLANS_LIST,
				icon: <IconFileCertificate />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'plans' }],
			},
			{
				_id: 'rides',
				href: PAGE_REGISTRY.operation.RIDES_LIST,
				icon: <IconListCheck />,
				permissions: [{ action: 'analysis_read', resources: { agency_ids: [] }, scope: 'rides' }],
			},
			{
				_id: 'sams',
				href: PAGE_REGISTRY.operation.SAMS_LIST,
				icon: <IconDeviceSim />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'sams' }],
			},
			{
				_id: 'vehicles',
				href: PAGE_REGISTRY.operation.VEHICLES_LIST,
				icon: <IconBus />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'vehicles' }],
			},
		],
	},
	{
		_id: 'offer',
		items: [
			{
				_id: 'lines',
				href: PAGE_REGISTRY.offer.LINES_LIST,
				icon: <IconRoute />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'lines' }],
			},
			{
				_id: 'typologies',
				href: PAGE_REGISTRY.offer.TYPOLOGIES_LIST,
				icon: <IconTopologyStar3 />,
				permissions: [{ action: 'nav', resources: { agency_ids: [] }, scope: 'typologies' }],
			},
			{
				_id: 'fares',
				href: PAGE_REGISTRY.offer.FARES_LIST,
				icon: <IconTicket />,
				permissions: [{ action: 'nav', resources: { agency_ids: [] }, scope: 'fares' }],
			},
			{
				_id: 'zones',
				href: PAGE_REGISTRY.offer.ZONES_LIST,
				icon: <IconLayoutCollage />,
				permissions: [{ action: 'nav', resources: { agency_ids: [] }, scope: 'zones' }],
			},
			{
				_id: 'events',
				href: PAGE_REGISTRY.offer.EVENTS_LIST,
				icon: <IconCalendarStar />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'events' }],
			},
			{
				_id: 'year_periods',
				href: PAGE_REGISTRY.offer.YEAR_PERIODS_LIST,
				icon: <IconClock />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'year_periods' }],
			},
		],
	},
	{
		_id: 'dates',
		items: [
			{
				_id: 'calendar',
				href: PAGE_REGISTRY.dates.CALENDAR_LIST,
				icon: <IconCalendarEvent />,
				permissions: [],
			},

			{
				_id: 'holidays',
				href: PAGE_REGISTRY.dates.HOLIDAYS_LIST,
				icon: <IconBeach />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'holidays' }],
			},

			{
				_id: 'annotations',
				href: PAGE_REGISTRY.dates.ANNOTATIONS_LIST,
				icon: <IconNote />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'annotations' }],
			},
		],
	},
	{
		_id: 'infrastructure',
		items: [
			{
				_id: 'schools',
				href: PAGE_REGISTRY.infrastructure.SCHOOLS_LIST,
				icon: <IconSchool />,
				permissions: [{ action: 'read', resources: { agency_ids: [] }, scope: 'schools' }],
			},
			{
				_id: 'stops',
				href: PAGE_REGISTRY.infrastructure.STOPS_LIST,
				icon: <IconFlag2 />,
				permissions: [{ action: 'read', resources: { agency_ids: [], location_ids: [] }, scope: 'stops' }],
			},
		],
	},
	{
		_id: 'core',
		items: [
			{
				_id: 'agencies',
				href: PAGE_REGISTRY.core.AGENCIES_LIST,
				icon: <IconBuildings />,
				permissions: [{ action: 'read', scope: 'agencies' }],
			},
			{
				_id: 'organizations',
				href: PAGE_REGISTRY.core.ORGANIZATIONS_LIST,
				icon: <IconSitemap />,
				permissions: [{ action: 'read', scope: 'organizations' }],
			},
			{
				_id: 'roles',
				href: PAGE_REGISTRY.core.ROLES_LIST,
				icon: <IconKey />,
				permissions: [{ action: 'read', scope: 'roles' }],
			},
			{
				_id: 'users',
				href: PAGE_REGISTRY.core.USERS_LIST,
				icon: <IconUser />,
				permissions: [{ action: 'read', scope: 'users' }],
			},
		],
	},
	{
		_id: 'dev',
		items: [
			{
				_id: 'banners',
				href: PAGE_REGISTRY.core.DEV_BANNERS_LIST,
				icon: <IconSpeakerphone />,
				permissions: [{ action: 'read', scope: 'banners' }],
			},
			{
				_id: 'changelog',
				href: PAGE_REGISTRY.core.DEV_CHANGELOGS_LIST,
				icon: <IconNews />,
				permissions: [{ action: 'read', scope: 'changelogs' }],
			},
		],
	},
] satisfies readonly SidebarNavigationGroupType[];
