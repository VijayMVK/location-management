# Step component select ordering

## Shared rules

Step option services sort before emitting results. `wizard-state.utils.ts` contains the shared
comparators: name/display values use an English locale-aware, case-insensitive comparison that
handles accents; records with a code sort by that code. `toStringOptions` and `toLookupOptions`
apply the same rules when mapping service results to dropdown options. Sorting copies arrays and
does not change option keys, saved form values, or selected IDs.

Currency services preserve the response order used by country-currency default resolution; the
currency dropdowns sort a separate display copy by code so the default choice remains unchanged.

Paged external-brand lookups request `code,asc` from the API and sort each returned page by code.
The server must honor the requested sort for ordering across page boundaries.

## Step 1 — Company selection

| Field/list                    | Data used for ordering                             | Rule                                                                                                                        |
| ----------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Company selector grid         | `SCCompany.subregion.name`, `country.name`, `code` | Initial API sort is ascending by subregion, country, then company code. An explicit grid-column sort replaces this default. |
| Country                       | `CountryDTO.code`                                  | Code ascending.                                                                                                             |
| Operation                     | `IdCodeNameDto.code`                               | Code ascending.                                                                                                             |
| Branch                        | `IdCodeNameDto.code`                               | Code ascending.                                                                                                             |
| Back-office                   | `IdCodeNameDto.code`                               | Code ascending.                                                                                                             |
| Company grid Subregion filter | `IdNameDto.name`                                   | Alphabetical by name.                                                                                                       |
| Company grid Country filter   | `IdNameDto.name`                                   | Alphabetical by name.                                                                                                       |

The company grid displays company code, subregion, and country. Its selected row is identified by
company ID, so sorting or reloading does not change the selection.

## Step 2 — Location classification

| Field/list                                     | Data used for ordering            | Rule                                 |
| ---------------------------------------------- | --------------------------------- | ------------------------------------ |
| Site type                                      | String value                      | Alphabetical by value.               |
| Business Type                                  | String value                      | Alphabetical by value.               |
| Profit Center Layer                            | String value                      | Alphabetical by value.               |
| Cost Center Category                           | String value                      | Alphabetical by value.               |
| Site type Level 2                              | String value                      | Alphabetical by value.               |
| Business Type Level 2                          | `IdCodeDto.code`                  | Code ascending.                      |
| Sales Type                                     | String value                      | Alphabetical by value.               |
| Hybrid Type                                    | Lookup code                       | Code ascending.                      |
| Taxation Type                                  | String value                      | Alphabetical by value.               |
| Channel                                        | `IdCodeShortDescriptionDto.code`  | Code ascending.                      |
| Supply Chain Region                            | String value                      | Alphabetical by value.               |
| Shop Type                                      | `IdCodeDto.code`                  | Code ascending.                      |
| Shop Grade                                     | `IdCodeDto.code`                  | Code ascending.                      |
| Reference-site list                            | `ReferenceSiteDTO.globalShopCode` | Code ascending.                      |
| Reference-site Local Shop Code filter          | Code string                       | Code ascending.                      |
| Reference-site Central Finance Code filter     | Code string                       | Code ascending.                      |
| Reference-site SAP Code filter                 | Code string                       | Code ascending.                      |
| Reference-site Global Scope Code - Name filter | Display string, code first        | Alphabetical by the displayed value. |

`Not Applicable` is a generated business sentinel in Sales Type, Taxation Type, and Supply Chain
Region; it is kept as the existing singleton or appended sentinel rather than mixed into the
service-provided list.

## Step 3 — Location identity

| Field/list       | Data used for ordering | Rule                                                            |
| ---------------- | ---------------------- | --------------------------------------------------------------- |
| ERPs Destination | String value           | Alphabetical by value; the API supplies no separate code field. |

## Step 4 — Physical location

| Field/list              | Data used for ordering                      | Rule                                                                                        |
| ----------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| City                    | `IdNameDto.name` (API label/name)           | Alphabetical by display name.                                                               |
| Transit Location        | `IAirport.iata`, falling back to label/name | Code ascending when IATA is present; otherwise alphabetical by the available display value. |
| Terminal                | `IdCodeNameDto.code`                        | Code ascending.                                                                             |
| Terminal Passenger Type | Lookup code, falling back to visible text   | Code ascending when available; otherwise alphabetical by label/description/name.            |
| Security Zone           | Lookup code, falling back to visible text   | Code ascending when available; otherwise alphabetical by label/description/name.            |
| Schengen Status         | `IdCodeDto.code`                            | Code ascending.                                                                             |

The first city associated with the selected transit location remains preselected by city ID after
the list is sorted.

## Step 5 — Summary

There are no selectable lists in the summary step.

## Step 6 — Enrichment

| Field/list                 | Data used for ordering                    | Rule                                                                             |
| -------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------- |
| Local Selling Currency     | `IdCodeDescriptionDto.code`               | Code ascending.                                                                  |
| POS Technology             | Lookup code, falling back to visible text | Code ascending when available; otherwise alphabetical by label/description/name. |
| POS Technology Type        | Lookup code, falling back to visible text | Code ascending when available; otherwise alphabetical by label/description/name. |
| Location Brand             | String value                              | Alphabetical by value.                                                           |
| External Retail Monobrand  | `IdCodeDescriptionDto.code`               | Code ascending, including server-side paging.                                    |
| External F&B Monobrand     | `IdCodeDto.code`                          | Code ascending.                                                                  |
| External Retail Multibrand | `IdCodeDescriptionDto.code`               | Code ascending, including server-side paging.                                    |
| External F&B Multibrand    | `IdCodeDescriptionDto.code`               | Code ascending, including server-side paging.                                    |
| Avolta Retail Brand        | `IdCodeDescriptionDto.code`               | Code ascending.                                                                  |
| Avolta F&B Brand           | `IdCodeDescriptionDto.code`               | Code ascending.                                                                  |
| Service Format             | `IdCodeDescriptionDto.code`               | Code ascending.                                                                  |
| Kitchen Concept            | `IdCodeDescriptionDto.code`               | Code ascending.                                                                  |

## Step 7 — Operational schedule details

| Field/list              | Data used for ordering                     | Rule                                                                 |
| ----------------------- | ------------------------------------------ | -------------------------------------------------------------------- |
| Reporting Currency      | `IdCodeDescriptionDto.code`                | Code ascending.                                                      |
| PEX                     | Visible label                              | Alphabetical (`No`, then `Yes`).                                     |
| Site Status             | Status code and API-defined lifecycle flow | **Exception:** preserve the API's business-defined status order.     |
| Reporting Active Status | Lookup code, falling back to visible text  | Code ascending when available; otherwise alphabetical by label/name. |

No selection order is persisted. Defaults such as Reporting Active Status remain selected by their
existing keys, regardless of the order in which options are displayed.
