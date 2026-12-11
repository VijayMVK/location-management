/**
 * Shared utility function for filter models
 * Extracts values from a constant object, optionally filtering out ignored values
 */
export function getValuesFromConstant(constant, ignoredValues?) {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}