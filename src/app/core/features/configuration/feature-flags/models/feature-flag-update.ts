export interface FeatureFlagUpdate {
	name: string;
	reason?: string | null;
	enabled: boolean;
}
