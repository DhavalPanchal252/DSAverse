// Canonical account IDs, never provider display names or email addresses.
export const isAccountId=(value:unknown):value is string=>typeof value==='string'&&(/^gh:\d+$/.test(value)||/^go:[a-f0-9]{64}$/.test(value))
