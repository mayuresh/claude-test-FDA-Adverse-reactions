const BASE = 'https://api.fda.gov/drug/event.json'

async function apiFetch(params) {
  const url = `${BASE}?${new URLSearchParams(params)}`
  const res = await fetch(url)
  if (res.status === 404) return []
  if (!res.ok) throw new Error(`FDA API error ${res.status}`)
  const json = await res.json()
  return json.results ?? []
}

export const fetchTopReactions = () =>
  apiFetch({ count: 'patient.reaction.reactionmeddrapt.exact', limit: 10 })

export const fetchTopDrugsForReaction = (reaction) =>
  apiFetch({
    search: `patient.reaction.reactionmeddrapt.exact:"${reaction}"`,
    count: 'patient.drug.medicinalproduct.exact',
    limit: 10,
  })

export const fetchGenderDistribution = async (reaction, drug) => {
  const results = await apiFetch({
    search: `patient.reaction.reactionmeddrapt.exact:"${reaction}" AND patient.drug.medicinalproduct.exact:"${drug}"`,
    count: 'patient.patientsex',
  })
  const labels = { '0': 'Unknown', '1': 'Male', '2': 'Female' }
  return results.map((r) => ({ name: labels[r.term] ?? r.term, value: r.count }))
}
