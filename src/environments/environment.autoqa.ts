const MAIN_URL = 'https://autoqa-masterdata.dufry.com/';

export const environment = {
    production: true,
    debugInfoEnabled: true,
    serverApiUrl: MAIN_URL,
    MD_BE_URL: MAIN_URL,
    MDLoginURL: `${MAIN_URL}#/login`,
    azureInsightsKey: "InstrumentationKey=''",
    azureInsightsSamplingPerc: '100',
    ribbonActiveProfile: 'QA AUTO'
};
