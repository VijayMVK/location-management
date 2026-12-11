import dayjs from 'dayjs/esm';
import { FeatureToggleDTO } from './FeatureToggleDTO';

export class FeatureFlag {
	name: string;
	description: string;
	enabled: boolean;
	lastModifiedBy: string;
	lastModified: string;
	lastModifiedDate: Date;
	reason: string;
	_disabled = false;

	constructor(featureToggle?: Partial<FeatureToggleDTO>) {
		this.name = featureToggle?.featureName ?? '';
		this.description = featureToggle?.description ?? '';
		this.enabled = featureToggle?.enabled ?? false;
		this.lastModifiedBy = featureToggle?.lastModifiedBy ?? '';

		if (!featureToggle?.lastModifiedDate) {
			this.lastModified = '';
		} else {
			this.lastModified = dayjs(featureToggle.lastModifiedDate).format('YYYY-MM-DD HH:mm');
		}
		this.lastModifiedDate = new Date(featureToggle?.lastModifiedDate ?? '');

		this.reason = featureToggle?.reason ?? '';
	}

	static toDTO(featureFlag: FeatureFlag): FeatureToggleDTO {
		const lastModifiedDate = Number.isFinite(featureFlag.lastModifiedDate.getTime())
			? featureFlag.lastModifiedDate.toISOString()
			: '';
		return {
			featureName: featureFlag.name,
			description: featureFlag.description,
			enabled: featureFlag.enabled,
			lastModifiedBy: featureFlag.lastModifiedBy,
			lastModifiedDate: lastModifiedDate,
			reason: featureFlag.reason,
		};
	}
}
