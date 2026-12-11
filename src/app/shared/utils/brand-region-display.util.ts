export interface ConfiguredBrandDisplay {
    displayBrand?: string | null;
    brandRegion?: string | null;
    region?: string | null;
    description?: string | null;
    name?: string | null;
    code?: string | null;
    label?: string | null;
}

export function formatDisplayBrandWithRegion(
    displayBrand?: string | null,
    brandRegion?: string | null,
): string {
    const brand = (displayBrand || '').trim();
    const region = (brandRegion || '').trim();

    if (brand && region) {
        return `${brand} - ${region}`;
    }

    return brand || region;
}

export function resolveConfiguredBrandName(brand?: ConfiguredBrandDisplay | string | null): string {
    if (!brand) {
        return '';
    }

    if (typeof brand === 'string') {
        return brand.trim();
    }

    return (brand.displayBrand || brand.description || brand.name || brand.code || '').trim();
}

export function formatConfiguredBrandDisplayLabel(
    brand?: ConfiguredBrandDisplay | string | null,
    fallbackLabel = '',
): string {
    if (!brand) {
        return fallbackLabel;
    }

    if (typeof brand === 'string') {
        return brand;
    }

    const brandName = resolveConfiguredBrandName(brand);
    const brandRegion = (brand.brandRegion || brand.region || '').trim();

    if (brandName && brandRegion) {
        const formattedLabel = formatDisplayBrandWithRegion(brandName, brandRegion);
        if (brandName.endsWith(` - ${brandRegion}`)) {
            return brandName;
        }
        return formattedLabel;
    }

    return fallbackLabel || brand.label || brandName;
}
