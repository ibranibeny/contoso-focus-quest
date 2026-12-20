using './main.bicep'

param location = 'southeastasia'
param cosmosLocation = 'southeastasia'
param swaLocation = 'eastasia'
param helperModelName = 'gpt-5.4-mini'
// Replace with the version listed in the Foundry model catalog for your region.
param helperModelVersion = 'REPLACE-WITH-CATALOG-VERSION'
param helperCapacity = 10
// Immutable OIDC subject for repositories created after 15 July 2026.
// Find OWNER_ID and REPO_ID with: gh api repos/OWNER/REPO --jq '.owner.id, .id'
param githubSubject = 'repo:ibranibeny@66096127/contoso-focus-quest@1503830708:environment:production'
