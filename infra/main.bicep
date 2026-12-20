// Focus Quest - Phase 2 Azure blueprint (specified, not deployed).
// Family sync API, grown-up AI helper and neural voices behind Azure Static Web Apps.
// Compiled in CI by .github/workflows/infra-validate.yml. Review with
// `az deployment group what-if` before any deployment.

targetScope = 'resourceGroup'

@description('Region for the API, data, AI and monitoring. Azure OpenAI and AI Speech are not offered in Indonesia Central, so the default is Southeast Asia.')
param location string = 'southeastasia'

@description('Region for Cosmos DB. Decide with the data-residency review (PoC item P-01): indonesiacentral keeps family data in-country.')
param cosmosLocation string = location

@description('Static Web Apps region (metadata only; static content is served globally).')
@allowed(['eastasia', 'westeurope', 'centralus', 'eastus2', 'westus2'])
param swaLocation string = 'eastasia'

@description('Container image of the Family API, for example acrfq....azurecr.io/focus-quest-api:1.0.0')
param apiImage string = 'mcr.microsoft.com/k8se/quickstart:latest'

@description('Model for the grown-up helper. Pick one offered as Data Zone Standard in the chosen region.')
param helperModelName string = 'gpt-5.4-mini'

@description('Model version from the Foundry model catalog for the chosen region.')
param helperModelVersion string

@description('Tokens-per-minute capacity (thousands) for the helper deployment.')
param helperCapacity int = 10

@description('GitHub OIDC subject allowed to deploy. Repositories created after 15 July 2026 use the immutable format repo:OWNER@OWNER_ID/REPO@REPO_ID:environment:production.')
param githubSubject string

param tags object = {
  workload: 'focus-quest'
  phase: '2'
}

var suffix = uniqueString(resourceGroup().id)
var roles = {
  contributor: 'b24988ac-6180-42a0-ab88-20f7382dd24c'
  acrPull: '7f951dda-4ed3-4680-a7ca-43fe172d538d'
  keyVaultSecretsUser: '4633458b-17de-408a-b874-0445c86b69e6'
  openAiUser: '5e0bd9bd-7b93-4f28-af87-19fc36ad61bd'
  speechUser: 'f2dc8367-1007-4938-bd23-fe263f013447'
}
// defaultTtl -1 = TTL enabled, items never expire unless they set their own ttl.
var cosmosContainers = [
  { name: 'families', ttl: -1 }
  { name: 'routines', ttl: -1 }
  { name: 'days', ttl: 2592000 } // 30 days (FR-020)
]

// ---------- identities ----------

resource apiIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-fq-api'
  location: location
  tags: tags
}

resource deployIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-fq-github-deploy'
  location: location
  tags: tags
}

resource githubFederation 'Microsoft.ManagedIdentity/userAssignedIdentities/federatedIdentityCredentials@2023-01-31' = {
  parent: deployIdentity
  name: 'github-production'
  properties: {
    issuer: 'https://token.actions.githubusercontent.com'
    subject: githubSubject
    audiences: ['api://AzureADTokenExchange']
  }
}

// Deploy identity: limited to this resource group. Narrow further in production.
resource deployRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(resourceGroup().id, deployIdentity.id, roles.contributor)
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roles.contributor)
    principalId: deployIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

// ---------- monitoring (server side only; the child app sends no telemetry) ----------

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-fq-${suffix}'
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: 'appi-fq-${suffix}'
  location: location
  kind: 'web'
  tags: tags
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: logs.id
    DisableLocalAuth: true
  }
}

// ---------- secrets ----------

resource vault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: 'kv-fq-${take(suffix, 10)}'
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: { family: 'A', name: 'standard' }
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 90
    enablePurgeProtection: true
  }
}

// The release job reads the External ID client secret to configure Static Web Apps.
resource vaultDeployRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(vault.id, deployIdentity.id, roles.keyVaultSecretsUser)
  scope: vault
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roles.keyVaultSecretsUser)
    principalId: deployIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

resource vaultRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(vault.id, apiIdentity.id, roles.keyVaultSecretsUser)
  scope: vault
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roles.keyVaultSecretsUser)
    principalId: apiIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

// ---------- data: Cosmos DB for NoSQL, serverless, Entra-only ----------

resource cosmos 'Microsoft.DocumentDB/databaseAccounts@2024-11-15' = {
  name: 'cosmos-fq-${suffix}'
  location: cosmosLocation
  kind: 'GlobalDocumentDB'
  tags: tags
  properties: {
    databaseAccountOfferType: 'Standard'
    locations: [
      {
        locationName: cosmosLocation
        failoverPriority: 0
        isZoneRedundant: false
      }
    ]
    capabilities: [{ name: 'EnableServerless' }]
    consistencyPolicy: { defaultConsistencyLevel: 'Session' }
    disableLocalAuth: true
  }
}

resource cosmosDb 'Microsoft.DocumentDB/databaseAccounts/sqlDatabases@2024-11-15' = {
  parent: cosmos
  name: 'focusquest'
  properties: {
    resource: { id: 'focusquest' }
  }
}

resource cosmosContainersRes 'Microsoft.DocumentDB/databaseAccounts/sqlDatabases/containers@2024-11-15' = [
  for c in cosmosContainers: {
    parent: cosmosDb
    name: c.name
    properties: {
      resource: {
        id: c.name
        partitionKey: { paths: ['/familyId'], kind: 'Hash', version: 2 }
        defaultTtl: c.ttl
      }
    }
  }
]

resource cosmosDataRole 'Microsoft.DocumentDB/databaseAccounts/sqlRoleAssignments@2024-11-15' = {
  parent: cosmos
  name: guid(cosmos.id, apiIdentity.id, 'data-contributor')
  properties: {
    roleDefinitionId: '${cosmos.id}/sqlRoleDefinitions/00000000-0000-0000-0000-000000000002'
    principalId: apiIdentity.properties.principalId
    scope: cosmos.id
  }
}

// ---------- AI: grown-up helper (Azure OpenAI) and neural voices (AI Speech) ----------

resource openAi 'Microsoft.CognitiveServices/accounts@2024-10-01' = {
  name: 'aoai-fq-${suffix}'
  location: location
  kind: 'OpenAI'
  sku: { name: 'S0' }
  tags: tags
  properties: {
    customSubDomainName: 'aoai-fq-${suffix}'
    disableLocalAuth: true
    publicNetworkAccess: 'Enabled'
  }
}

resource helperDeployment 'Microsoft.CognitiveServices/accounts/deployments@2024-10-01' = {
  parent: openAi
  name: 'helper'
  sku: {
    name: 'DataZoneStandard'
    capacity: helperCapacity
  }
  properties: {
    model: {
      format: 'OpenAI'
      name: helperModelName
      version: helperModelVersion
    }
    raiPolicyName: 'Microsoft.DefaultV2'
  }
}

resource speech 'Microsoft.CognitiveServices/accounts@2024-10-01' = {
  name: 'speech-fq-${suffix}'
  location: location
  kind: 'SpeechServices'
  sku: { name: 'S0' }
  tags: tags
  properties: {
    customSubDomainName: 'speech-fq-${suffix}'
    disableLocalAuth: true
    publicNetworkAccess: 'Enabled'
  }
}

resource openAiRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(openAi.id, apiIdentity.id, roles.openAiUser)
  scope: openAi
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roles.openAiUser)
    principalId: apiIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

resource speechRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(speech.id, apiIdentity.id, roles.speechUser)
  scope: speech
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roles.speechUser)
    principalId: apiIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

// ---------- API: Container Apps (consumption, scale to zero) ----------

resource registry 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: 'acrfq${suffix}'
  location: location
  sku: { name: 'Basic' }
  tags: tags
  properties: {
    adminUserEnabled: false
  }
}

resource registryPull 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(registry.id, apiIdentity.id, roles.acrPull)
  scope: registry
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roles.acrPull)
    principalId: apiIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

resource containerEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: 'cae-fq-${suffix}'
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logs.properties.customerId
        sharedKey: logs.listKeys().primarySharedKey
      }
    }
  }
}

resource api 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'ca-fq-api'
  location: location
  tags: tags
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: { '${apiIdentity.id}': {} }
  }
  properties: {
    managedEnvironmentId: containerEnv.id
    configuration: {
      activeRevisionsMode: 'Multiple'
      ingress: {
        external: true
        targetPort: 8080
        allowInsecure: false
      }
      registries: [
        {
          server: registry.properties.loginServer
          identity: apiIdentity.id
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'api'
          image: apiImage
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
          env: [
            { name: 'AZURE_CLIENT_ID', value: apiIdentity.properties.clientId }
            { name: 'COSMOS_ENDPOINT', value: cosmos.properties.documentEndpoint }
            { name: 'OPENAI_ENDPOINT', value: openAi.properties.endpoint }
            { name: 'OPENAI_DEPLOYMENT', value: helperDeployment.name }
            { name: 'SPEECH_RESOURCE_ID', value: speech.id }
            { name: 'SPEECH_REGION', value: location }
            { name: 'KEY_VAULT_URI', value: vault.properties.vaultUri }
            { name: 'APPLICATIONINSIGHTS_CONNECTION_STRING', value: appInsights.properties.ConnectionString }
          ]
        }
      ]
      scale: {
        minReplicas: 0
        maxReplicas: 3
      }
    }
  }
  dependsOn: [registryPull]
}

// ---------- front end: Static Web Apps Standard with the API linked ----------

resource web 'Microsoft.Web/staticSites@2024-04-01' = {
  name: 'swa-fq-${suffix}'
  location: swaLocation
  tags: tags
  sku: {
    name: 'Standard'
    tier: 'Standard'
  }
  properties: {
    stagingEnvironmentPolicy: 'Enabled'
    allowConfigFileUpdates: true
  }
}

resource webBackend 'Microsoft.Web/staticSites/linkedBackends@2024-04-01' = {
  parent: web
  name: 'family-api'
  properties: {
    backendResourceId: api.id
    region: location
  }
}

output webHostname string = web.properties.defaultHostname
output apiFqdn string = api.properties.configuration.ingress.fqdn
output deployClientId string = deployIdentity.properties.clientId
output keyVaultUri string = vault.properties.vaultUri
