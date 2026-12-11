import { Injectable, inject } from '@angular/core';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { SQFT_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { IBohSqm } from 'app/shared/models/boh-sqm.model';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { IOtherFohSqm } from 'app/shared/models/other-foh-sqm.model';
import { HelperService } from 'app/core/services/helper.service';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import {
	buildLocationSizeSavePair,
} from 'app/shared/utils/location-size-unit.utils';
import {
	pickShopSizeDisplayValue,
	ShopSizeEditedIn,
} from 'app/shared/utils/shop-size-unit.utils';

@Injectable()
export class LocationSizeDataMappingService {
	private readonly helperService = inject(HelperService);

	mapLocationCategoriesOnReceive(
		locationSqmCategories: ILocationSqmCategory[],
		unitOfMeasure: string,
	): ILocationSqmCategory[] {
		if (!locationSqmCategories) {
			return [];
		}
		const sortedCategories = [...locationSqmCategories]?.sort((c1, c2) => {
			const firstCategoryCode = Number.parseInt(c1.category.code, 10);
			const secondCategory2Code = Number.parseInt(c2.category.code, 10);
			return firstCategoryCode > secondCategory2Code ? 1 : -1;
		});

		return sortedCategories.map(category => ({
			...category,
			area: category.area ?? null,
			areaSqf: category.areaSqf ?? null,
			displayedArea: pickShopSizeDisplayValue(category.area, category.areaSqf, unitOfMeasure),
			editedIn: null,
			category: {
				...category.category,
				label: this.helperService.setLabelOnEntity(category.category, ['code', 'description']),
			},
		}));
	}

	mapOtherFohSqmOnReceive(otherFohSqm: IOtherFohSqm, unitOfMeasure: string): IOtherFohSqm {
		const source = otherFohSqm ?? {};
		return {
			...source,
			marketingPromotions: source.marketingPromotions ?? null,
			marketingPromotionsSqf: source.marketingPromotionsSqf ?? null,
			marketingPromotionsDisplayed: pickShopSizeDisplayValue(
				source.marketingPromotions,
				source.marketingPromotionsSqf,
				unitOfMeasure,
			),
			marketingPromotionsEditedIn: null,
			cashPos: source.cashPos ?? null,
			cashPosSqf: source.cashPosSqf ?? null,
			cashPosDisplayed: pickShopSizeDisplayValue(source.cashPos, source.cashPosSqf, unitOfMeasure),
			cashPosEditedIn: null,
			walkway: source.walkway ?? null,
			walkwaySqf: source.walkwaySqf ?? null,
			walkwayDisplayed: pickShopSizeDisplayValue(source.walkway, source.walkwaySqf, unitOfMeasure),
			walkwayEditedIn: null,
		};
	}

	mapBohSqmOnReceive(bohSqm: IBohSqm, unitOfMeasure: string): IBohSqm {
		const source = bohSqm ?? {};
		return {
			...source,
			storage: source.storage ?? null,
			storageSqf: source.storageSqf ?? null,
			storageDisplayed: pickShopSizeDisplayValue(source.storage, source.storageSqf, unitOfMeasure),
			storageEditedIn: null,
		};
	}

	/** @deprecated Prefer pickShopSizeDisplayValue — kept for callers that still pass a single SQM value. */
	mapValueOnReceive(property: number, unitOfMeasure: string): number {
		return pickShopSizeDisplayValue(property || 0, null, unitOfMeasure) ?? 0;
	}

	mapLocationSqmCategoriesOnSave(
		categories: ILocationSqmCategory[],
		unitOfMeasure: string,
	): ILocationSqmCategory[] {
		return categories.map(c => {
			const pair = buildLocationSizeSavePair(
				c.editedIn ?? null,
				unitOfMeasure,
				c.editedIn === SQFT_VALUE ? c.areaSqf : c.area,
				c.area,
				c.areaSqf,
			);
			return {
				...c,
				area: pair.sqm,
				areaSqf: pair.sqf,
			};
		});
	}

	mapOtherFohSqmOnSave(otherFohSqm: IOtherFohSqm, unitOfMeasure: string): IOtherFohSqm {
		const marketing = buildLocationSizeSavePair(
			otherFohSqm?.marketingPromotionsEditedIn ?? null,
			unitOfMeasure,
			otherFohSqm?.marketingPromotionsEditedIn === SQFT_VALUE
				? otherFohSqm?.marketingPromotionsSqf
				: otherFohSqm?.marketingPromotions,
			otherFohSqm?.marketingPromotions,
			otherFohSqm?.marketingPromotionsSqf,
		);
		const cashPos = buildLocationSizeSavePair(
			otherFohSqm?.cashPosEditedIn ?? null,
			unitOfMeasure,
			otherFohSqm?.cashPosEditedIn === SQFT_VALUE ? otherFohSqm?.cashPosSqf : otherFohSqm?.cashPos,
			otherFohSqm?.cashPos,
			otherFohSqm?.cashPosSqf,
		);
		const walkway = buildLocationSizeSavePair(
			otherFohSqm?.walkwayEditedIn ?? null,
			unitOfMeasure,
			otherFohSqm?.walkwayEditedIn === SQFT_VALUE ? otherFohSqm?.walkwaySqf : otherFohSqm?.walkway,
			otherFohSqm?.walkway,
			otherFohSqm?.walkwaySqf,
		);

		return {
			...otherFohSqm,
			marketingPromotions: marketing.sqm,
			marketingPromotionsSqf: marketing.sqf,
			cashPos: cashPos.sqm,
			cashPosSqf: cashPos.sqf,
			walkway: walkway.sqm,
			walkwaySqf: walkway.sqf,
		};
	}

	mapBohSqmOnSave(bohSqm: IBohSqm, unitOfMeasure: string): IBohSqm {
		const storage = buildLocationSizeSavePair(
			bohSqm?.storageEditedIn ?? null,
			unitOfMeasure,
			bohSqm?.storageEditedIn === SQFT_VALUE ? bohSqm?.storageSqf : bohSqm?.storage,
			bohSqm?.storage,
			bohSqm?.storageSqf,
		);
		return {
			...bohSqm,
			storage: storage.sqm,
			storageSqf: storage.sqf,
		};
	}

	/**
	 * Builds a dual save pair for a single numeric field.
	 * When `editedIn` is set, only that unit is sent (other null).
	 */
	mapDualValueOnSave(
		editedIn: ShopSizeEditedIn,
		unitOfMeasure: string,
		displayValue: number | null | undefined,
		loadedSqm: number | null | undefined,
		loadedSqf: number | null | undefined,
	): { sqm: number | null; sqf: number | null } {
		return buildLocationSizeSavePair(editedIn, unitOfMeasure, displayValue, loadedSqm, loadedSqf);
	}

	/** @deprecated Use mapDualValueOnSave. Returns SQM side only for legacy callers. */
	mapValueOnSave(value: number, unitOfMeasure: string): number {
		const pair = buildLocationSizeSavePair(unitOfMeasure as ShopSizeEditedIn, unitOfMeasure, value, value, null);
		return Number(pair.sqm ?? 0);
	}

	getTotalSqm(locationSqmData: ILocationSqmInfo): number {
		return (
			this.getTotalCategories(locationSqmData) +
			this.getOtherFoh(locationSqmData) +
			this.getTotalBoh(locationSqmData) +
			this.getTotalUnmappedSpace(locationSqmData)
		);
	}

	getTotalCategories(locationSqmData: ILocationSqmInfo): number {
		return locationSqmData?.locationSqmCategories?.reduce(
			(sum, category: ILocationSqmCategory) => sum + Number(category.displayedArea ?? category.area ?? 0),
			0,
		);
	}

	getOtherFoh(locationSqmData: ILocationSqmInfo): number {
		const otherFohValues = ['cashPosDisplayed', 'marketingPromotionsDisplayed', 'walkwayDisplayed'];
		let totalFoh = 0;
		if (locationSqmData.otherFohSqm) {
			for (const otherFohValue of otherFohValues) {
				const fallbackKey = otherFohValue.replace('Displayed', '');
				totalFoh += Number(
					locationSqmData.otherFohSqm[otherFohValue] ?? locationSqmData.otherFohSqm[fallbackKey] ?? 0,
				);
			}
		}
		return totalFoh || 0;
	}

	getTotalBoh(locationSqmData: ILocationSqmInfo): number {
		return (
			Number(locationSqmData?.bohSqm?.storageDisplayed ?? locationSqmData?.bohSqm?.storage) || 0
		);
	}

	getTotalUnmappedSpace(locationSqmData: ILocationSqmInfo): number {
		return Number(locationSqmData.unmappedSpaceDisplayed ?? locationSqmData.unmappedSpace) || 0;
	}

	mapLocationDetailsOnReceive(
		locationSqmData: ILocationDetails,
		_unitOfMeasure: string,
	): ILocationDetails {
		const operational = locationSqmData?.locationOperationalSize;
		const totalOperationalSpace = operational?.totalOperationalSpace;
		const totalOperationalSpaceSqf = operational?.totalOperationalSpaceSqf;
		const existingShop = locationSqmData?.shopSize;
		const totalContractualSpace =
			existingShop?.totalContractualSpace ?? locationSqmData['totalContractualSpace'];
		const totalContractualSpaceSqf =
			existingShop?.totalContractualSpaceSqf ?? locationSqmData['totalContractualSpaceSqf'];

		// Keep canonical SQM/SQF duals on shopSize. UI picks the active unit at display time —
		// do not overwrite totalCommercialSpace with an SQF display value (that corrupted saves).
		const commercialSqm = totalOperationalSpace ?? existingShop?.totalCommercialSpace ?? null;
		const commercialSqf = totalOperationalSpaceSqf ?? existingShop?.totalCommercialSpaceSqf ?? null;

		if (!locationSqmData.shopSize) {
			locationSqmData.shopSize = {
				totalCommercialSpace: commercialSqm,
				totalCommercialSpaceSqf: commercialSqf,
				totalContractualSpace,
				totalContractualSpaceSqf,
			};
		}

		return {
			..._cloneDeep(locationSqmData),
			shopSize: {
				...locationSqmData.shopSize,
				totalCommercialSpace: commercialSqm,
				totalCommercialSpaceSqf: commercialSqf,
				totalContractualSpace: totalContractualSpace ?? null,
				totalContractualSpaceSqf: totalContractualSpaceSqf ?? null,
			},
			locationOperationalSize: operational
				? {
						...operational,
						totalOperationalSpace: totalOperationalSpace ?? null,
						totalOperationalSpaceSqf: totalOperationalSpaceSqf ?? null,
					}
				: operational,
		};
	}

	mapLocationDetailsOnSave(locationSqmData: ILocationDetails, _unitOfMeasure: string): ILocationDetails {
		// Location Size panel does not edit operational/contractual — pass through canonical duals.
		return _cloneDeep(locationSqmData);
	}

	/** Active-unit operational/commercial display for difference checks and headers. */
	getOperationalDisplayValue(location: ILocationDetails | null | undefined, unitOfMeasure: string): number | null {
		const operational = location?.locationOperationalSize;
		const shopSize = location?.shopSize;
		return pickShopSizeDisplayValue(
			operational?.totalOperationalSpace ?? shopSize?.totalCommercialSpace,
			operational?.totalOperationalSpaceSqf ?? shopSize?.totalCommercialSpaceSqf,
			unitOfMeasure,
		);
	}

	getLastDayOfCurrentMonth(period): Date {
		return new Date(period.getFullYear(), period.getMonth() + 1, 0);
	}

	updateRetailTotals(locationSqmData: ILocationSqmInfo): void {
		locationSqmData.totalCategorySpace = Number(this.getTotalCategories(locationSqmData)?.toFixed(2));
		locationSqmData.totalOtherSqm = Number(this.getOtherFoh(locationSqmData).toFixed(2));
		locationSqmData.totalBackOfHouseSqm = Number(this.getTotalBoh(locationSqmData).toFixed(2));
		locationSqmData.unmappedSpaceDisplayed = Number(this.getTotalUnmappedSpace(locationSqmData).toFixed(2));
		locationSqmData.totalFrontOfHouseSqm = Number(
			(locationSqmData.totalCategorySpace + locationSqmData.totalOtherSqm).toFixed(2),
		);
		locationSqmData.totalSqm = Number(this.getTotalSqm(locationSqmData).toFixed(2));
	}

	updateFbTotals(locationSqmData: ILocationSqmInfo): void {
		locationSqmData.totalFrontOfHouseSqm = Number(
			Number(
				(locationSqmData.sizeValues ?? [])
					.filter(item => item?.property?.type === LOCATION_SIZE_PROPERTY_TYPES.FOH)
					.reduce(
						(sum, item) => sum + (Number(item?.displayedValue ?? item?.propertyValue) || 0),
						0,
					),
			).toFixed(2),
		);

		locationSqmData.totalBackOfHouseSqm = Number(
			Number(
				(locationSqmData.sizeValues ?? [])
					.filter(item => item?.property?.type === LOCATION_SIZE_PROPERTY_TYPES.BOH)
					.reduce(
						(sum, item) => sum + (Number(item?.displayedValue ?? item?.propertyValue) || 0),
						0,
					),
			).toFixed(2),
		);

		locationSqmData.unmappedSpaceDisplayed = Number(this.getTotalUnmappedSpace(locationSqmData).toFixed(2));

		locationSqmData.totalSqm =
			locationSqmData.totalFrontOfHouseSqm +
			locationSqmData.totalBackOfHouseSqm +
			(locationSqmData.unmappedSpaceDisplayed ?? 0);
	}

	mapLocationSqmDataOnReceive(
		resp: ILocationSqmInfo,
		isBusinessTypeFB: boolean,
		currentUnitOfMeasure: string,
	): ILocationSqmInfo {
		const locationSqmCategories: ILocationSqmCategory[] = [];
		const otherFohSqm: IOtherFohSqm = {};
		const bohSqm: IBohSqm = {};
		let convertedResp: ILocationSqmInfo;
		if (resp.sizeValues) {
			for (const sizeValue of resp.sizeValues) {
				const property = sizeValue?.property;
				if (!property) return;
				if (isBusinessTypeFB) {
					sizeValue.displayedValue = pickShopSizeDisplayValue(
						sizeValue.propertyValue,
						sizeValue.propertyValueSqf,
						currentUnitOfMeasure,
					);
					sizeValue.editedIn = null;
				} else {
					this.mapRetailStructure(property, locationSqmCategories, sizeValue, otherFohSqm, bohSqm);
				}
			}
			convertedResp = {
				...resp,
				totalSqm: resp.totalSqm,
				totalSqf: resp.totalSqf,
				totalFohSqm: resp.totalFohSqm,
				totalFohSqf: resp.totalFohSqf,
				totalBohSqm: resp.totalBohSqm,
				totalBohSqf: resp.totalBohSqf,
				unmappedSpace: resp.unmappedSpace,
				unmappedSpaceSqf: resp.unmappedSpaceSqf,
				locationSqmCategories,
				otherFohSqm,
				bohSqm,
			};
			const convertedSizeValues = resp.sizeValues.map(sizeValue => ({
				...sizeValue,
				propertyValue: sizeValue.propertyValue ?? null,
				propertyValueSqf: sizeValue.propertyValueSqf ?? null,
				displayedValue: pickShopSizeDisplayValue(
					sizeValue.propertyValue,
					sizeValue.propertyValueSqf,
					currentUnitOfMeasure,
				),
				editedIn: null as ShopSizeEditedIn,
			}));
			convertedResp.sizeValues = convertedSizeValues;
			return this.applyCommonMapping(convertedResp, currentUnitOfMeasure);
		}
		return {
			location: this.mapLocationDetailsOnReceive(resp.location, currentUnitOfMeasure),
		};
	}

	private mapRetailStructure(
		property: any,
		locationSqmCategories: ILocationSqmCategory[],
		sizeValue: ILocationSizeValue,
		otherFohSqm: IOtherFohSqm,
		bohSqm: IBohSqm,
	) {
		if (property.type === LOCATION_SIZE_PROPERTY_TYPES.CATEGORY) {
			locationSqmCategories.push({
				id: sizeValue.id,
				category: {
					...property,
					code: property.code,
					description: `${property.name}`,
				},
				area: sizeValue?.propertyValue ?? null,
				areaSqf: sizeValue?.propertyValueSqf ?? null,
				displayedArea: sizeValue?.propertyValue ?? null,
				editedIn: null,
			});
		} else if (property.type === LOCATION_SIZE_PROPERTY_TYPES.OTHER) {
			this.mapProperty(otherFohSqm, property.name, OTHER_FOH_FIELDS, sizeValue);
		} else if (property.type === LOCATION_SIZE_PROPERTY_TYPES.BOH) {
			this.mapProperty(bohSqm, property.name, BOH_FIELDS, sizeValue);
		}
	}

	private applyCommonMapping(resp: ILocationSqmInfo, currentUnitOfMeasure: string): ILocationSqmInfo {
		// Keep BE dual totals (totalSqm/totalSqf, totalFoh*, totalBoh*) intact for unchanged saves.
		// UI display totals are projected into totalFrontOfHouseSqm / totalBackOfHouseSqm / unmappedSpaceDisplayed
		// and then refreshed by updateRetailTotals / updateFbTotals from line displayed values.
		return {
			...resp,
			locationSqmCategories: this.mapLocationCategoriesOnReceive(
				resp.locationSqmCategories,
				currentUnitOfMeasure,
			),
			otherFohSqm: this.mapOtherFohSqmOnReceive(resp.otherFohSqm ?? {}, currentUnitOfMeasure),
			bohSqm: this.mapBohSqmOnReceive(resp.bohSqm, currentUnitOfMeasure),
			unmappedSpace: resp.unmappedSpace ?? null,
			unmappedSpaceSqf: resp.unmappedSpaceSqf ?? null,
			unmappedSpaceDisplayed: pickShopSizeDisplayValue(
				resp.unmappedSpace,
				resp.unmappedSpaceSqf,
				currentUnitOfMeasure,
			),
			unmappedSpaceEditedIn: null,
			totalFrontOfHouseSqm: pickShopSizeDisplayValue(resp.totalFohSqm, resp.totalFohSqf, currentUnitOfMeasure),
			totalFrontOfHouseSqf: resp.totalFohSqf ?? null,
			totalBackOfHouseSqm: pickShopSizeDisplayValue(resp.totalBohSqm, resp.totalBohSqf, currentUnitOfMeasure),
			totalBackOfHouseSqf: resp.totalBohSqf ?? null,
			// Keep BE totalSqm/totalSqf canonical here; updateRetailTotals/updateFbTotals
			// overwrite totalSqm with the active-unit display sum for the UI.
			totalSqm: resp.totalSqm ?? null,
			totalSqf: resp.totalSqf ?? null,
			location: this.mapLocationDetailsOnReceive(resp.location, currentUnitOfMeasure),
		};
	}

	private mapProperty(
		sqm: IOtherFohSqm | IBohSqm,
		propertyName: string,
		fields: ILocationSizeRightPanelField[],
		locationSizeValue: ILocationSizeValue,
	): void {
		const matchingField = fields.find(field =>
			this.normalize(field?.fieldLabel)?.includes(this.normalize(propertyName)),
		);
		if (matchingField) {
			sqm[`${matchingField.field}Property`] = locationSizeValue?.property;
			sqm[matchingField.field] = locationSizeValue?.propertyValue ?? null;
			sqm[`${matchingField.field}Sqf`] = locationSizeValue?.propertyValueSqf ?? null;
			sqm[matchingField.displayedField] = locationSizeValue?.propertyValue ?? null;
			sqm[`${matchingField.field}EditedIn`] = null;
		}
	}

	normalize(str?: string): string {
		return str ? [...str].filter(c => /[a-zA-Z]/.test(c))?.join('')?.toLowerCase() : '';
	}
}
