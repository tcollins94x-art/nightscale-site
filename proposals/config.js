// Nightscale proposals: the ONE setting the site needs.
// Paste the Production URL of the "API" webhook from the n8n workflow here.
// Moving n8n (new plan, new account, self-hosted)? Re-import the workflow and change this line only.
window.NS_PROPOSALS = {
  api: 'https://nightscale.app.n8n.cloud/webhook/ns-proposals',
  // Set to true to try the pages with fake data and no n8n (nothing is saved or sent).
  demo: false,
  // Set to true once the workflow with the landlord register journey is live in n8n. Shows its button in the admin.
  offers: false
};
