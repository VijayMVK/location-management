import { Injectable } from '@angular/core';
import { IOrganicGrowthPeriod } from 'app/core/features/organic-growth/models/organic-growth.model';
import { moment } from 'app/shared/services/moment-util';

@Injectable()
export class OrganicGrowthUtilsService {
	isAfterCutOffDate(period: IOrganicGrowthPeriod): boolean {
		const today = moment().startOf('day');
		const cutOffDate = moment(period?.cutOffDate)?.startOf('day');
		return today?.isAfter(cutOffDate);
	}

	isAfterHardCutOffDate(period: IOrganicGrowthPeriod): boolean {
		return moment().isAfter(new Date(period?.hardCutOffDate));
	}

  sortPeriods(resp: IOrganicGrowthPeriod[]): IOrganicGrowthPeriod[] {
    return resp.sort((accumulator, currentValue) => (accumulator.id < currentValue.id ? 1 : -1));
  }

  getDefaultPeriod(periods: IOrganicGrowthPeriod[], periodId?: number): IOrganicGrowthPeriod | undefined {
    if (!periods?.length) {
      return undefined;
    }

    if (periodId !== undefined && periodId !== null) {
      return periods.find(period => period?.id === periodId);
    }

    const currentPeriod = Number.parseInt(moment().format('YYYYMM'), 10);
    const exactMatch = periods.find(period => period?.period === currentPeriod);
    if (exactMatch) {
      return exactMatch;
    }

    const eligiblePeriods = periods.filter(period => period?.period <= currentPeriod);
    if (!eligiblePeriods.length) {
      return undefined;
    }

    return eligiblePeriods.reduce(
      (latest, period) => (period.period > latest.period ? period : latest),
      eligiblePeriods[0]
    );
  }
}
