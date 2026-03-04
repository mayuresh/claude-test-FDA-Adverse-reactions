/**
 * fdaApi.js
 *
 * Service module for fetching data from the FDA Drug Adverse Events API.
 * Docs: https://open.fda.gov/apis/drug/event/
 *
 * The API uses Elasticsearch/Lucene query syntax for `search` parameters,
 * and a `count` parameter to aggregate results by a specific field.
 * No API key is required for public access (rate limit: 240 req/min).
 */

// Base endpoint for drug adverse event reports
const BASE = 'https://api.fda.gov/drug/event.json'

/**
 * Internal helper that builds the full URL from a params object,
 * fetches it, and returns the `results` array from the response.
 *
 * The FDA API returns HTTP 404 when a valid query produces zero results
 * (rather than an empty array), so we normalise that to [] here.
 *
 * @param {Record<string, string|number>} params - Query parameters (search, count, limit, etc.)
 * @returns {Promise<Array>} Array of result objects, each with `term` and `count` fields.
 */
async function apiFetch(params) {
  const url = `${BASE}?${new URLSearchParams(params)}`
  const res = await fetch(url)

  // FDA returns 404 when the query matches no documents — treat as empty
  if (res.status === 404) return []

  if (!res.ok) throw new Error(`FDA API error ${res.status}`)

  const json = await res.json()
  return json.results ?? []
}

/**
 * Fetches the top 10 adverse drug reactions across all reports.
 *
 * Uses the `count` parameter on the MedDRA reaction term field to get
 * a frequency-ranked list of reaction names.
 *
 * Example result item: { term: "NAUSEA", count: 215876 }
 *
 * @returns {Promise<Array<{term: string, count: number}>>}
 */
export const fetchTopReactions = () =>
  apiFetch({ count: 'patient.reaction.reactionmeddrapt.exact', limit: 10 })

/**
 * Fetches the top 10 drugs associated with a specific adverse reaction.
 *
 * Filters reports to those containing the given reaction, then counts
 * by the drug's medicinal product name to find the most commonly implicated drugs.
 *
 * Example result item: { term: "HUMIRA", count: 11234 }
 *
 * @param {string} reaction - MedDRA reaction term, e.g. "NAUSEA"
 * @returns {Promise<Array<{term: string, count: number}>>}
 */
export const fetchTopDrugsForReaction = (reaction) =>
  apiFetch({
    search: `patient.reaction.reactionmeddrapt.exact:"${reaction}"`,
    count: 'patient.drug.medicinalproduct.exact',
    limit: 10,
  })

/**
 * Fetches the gender distribution for reports involving a specific
 * reaction AND a specific drug.
 *
 * The `patient.patientsex` field uses numeric codes:
 *   0 = Unknown, 1 = Male, 2 = Female
 *
 * Results are mapped to human-readable labels and returned in a format
 * suitable for Recharts PieChart: [{ name, value }].
 *
 * @param {string} reaction - MedDRA reaction term, e.g. "NAUSEA"
 * @param {string} drug - Drug name, e.g. "HUMIRA"
 * @returns {Promise<Array<{name: string, value: number}>>}
 */
export const fetchGenderDistribution = async (reaction, drug) => {
  const results = await apiFetch({
    // AND operator narrows results to reports that mention both the reaction and the drug
    search: `patient.reaction.reactionmeddrapt.exact:"${reaction}" AND patient.drug.medicinalproduct.exact:"${drug}"`,
    count: 'patient.patientsex',
  })

  // Map numeric sex codes returned by the API to display labels
  const labels = { '0': 'Unknown', '1': 'Male', '2': 'Female' }
  return results.map((r) => ({ name: labels[r.term] ?? r.term, value: r.count }))
}
