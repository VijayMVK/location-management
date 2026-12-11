import { ITabLink } from 'app/shared/models/tab-link.model';
import { LOCATION_MANAGEMENT_MENU_TITLES } from './menu-options.constants';

export const SITE_CREATION_ROUTE = '/locations/site-creation';

export const LM_TAB_LINKS: ITabLink[] = [
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.COMPANY_MANAGEMENT,
		path: '/companies/overview',
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
		path: '/locations',
		tabs: [
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
				path: '/locations/overview',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION,
				path: `${SITE_CREATION_ROUTE}/overview`,
			},
		],
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LOYALTY,
		path: '/loyalty/overview',
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_SIZE,
		path: '/location-size/overview',
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.PAX_MANAGEMENT,
		path: '/pax',
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION,
		path: '/configuration',
		tabs: [
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.COUNTRIES,
				path: '/configuration/countries',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.CITIES,
				path: '/configuration/cities',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.TERMINALS,
				path: '/configuration/transit-locations',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.AVOLTA_OPERATIONS,
				path: '/configuration/operations',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.BRANCH_MANAGEMENT,
				path: '/configuration/branch',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.BACKOFFICE_MANAGEMENT,
				path: '/configuration/back-office',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_BRANDS,
				path: '/configuration/location-brands',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION_ADMIN,
				path: '/configuration/site-creation-admin',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.USER_GUIDE,
				path: '/configuration/user-guides',
			},
			{
				label: LOCATION_MANAGEMENT_MENU_TITLES.FEATURE_FLAGS,
				path: '/configuration/feature-flags',
			},
		],
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.SELF_SERVICE_REPORTING,
		path: '/self-service',
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LAYOUT,
		path: '/location-layout/overview',
	},
	{
		label: LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH,
		path: '/organic-growth/overview',
	},
];
