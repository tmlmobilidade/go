# TML Mobilidade GitHub issue types and fields

Organization: `tmlmobilidade`.

## Reading enabled issue types

Always query the live enabled issue types from `tmlmobilidade` when creating an issue so choices reflect changes to the organization's configuration.

Prefer the repository GraphQL query (works with repository-scoped tokens as well as org tokens) and filter to `isEnabled == true`:

```bash
gh api graphql -f query='
  query($owner: String!, $repo: String!) {
    repository(owner: $owner, name: $repo) {
      issueTypes(first: 25) {
        nodes { id name isEnabled description }
      }
    }
  }' -f owner=tmlmobilidade -f repo=go \
  --jq '.data.repository.issueTypes.nodes[] | select(.isEnabled)'
```

With organization-level access, `gh api orgs/tmlmobilidade/issue-types --jq '.[] | select(.is_enabled)'` returns the same enabled types.

## Issue types and applicable fields

Current snapshot of enabled types (verify live before offering choices):

| Type | Intended use | Fields |
|---|---|---|
| Question | Just a question | Modules |
| Bug | An unexpected problem or behavior | Priority, Progress, AI, Start date, Target date, Modules |
| Feature | A request, idea, or new functionality | Priority, Progress, AI, Start date, Target date, Modules |
| Documentation | Improvements or additions to documentation | Priority, Progress, AI, Start date, Target date |
| Routine | Regular maintenance tasks to keep things tidy | Priority, Progress, AI |
| Project | Set of features that require more complex planning | Priority, Progress, AI, Start date, Target date, Modules |

## Native issue types and dependencies

Set both the issue type and blockers directly in GitHub — never write them into the Markdown body.

### Native Type field

- **REST:** Pass `type` (the enabled type name, e.g. `"Routine"`) in `POST /repos/{owner}/{repo}/issues` when creating the issue, or update it with `PATCH /repos/{owner}/{repo}/issues/{issue_number}` (`-f type="<TypeName>"`).
- **GraphQL:** Pass `issueTypeId` (from the live `issueTypes` query) to `createIssue`, or update it with `updateIssueIssueType(input: { issueId, issueTypeId })`.

### Native Blocked by dependencies

For each confirmed blocker, add a **Blocked by** relationship on the new issue:

- **REST:** `POST /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocked_by` with `-F issue_id=<blocking_issue_numeric_id>` (use the blocking issue's numeric database `id`, not its issue number).
- **GraphQL:** `addBlockedBy(input: { issueId: "<newIssueNodeId>", blockingIssueId: "<blockingIssueNodeId>" })`.

If an issue has no blockers, do not create any dependency links and do not add a `None` placeholder anywhere in the description.

### Post-publish verification

Read back the published issue and its dependencies to confirm GitHub saved them:

- **Native Type:** `gh api repos/{owner}/{repo}/issues/{issue_number} --jq '.type.name'` (or GraphQL `issueType { name }`).
- **Blocked by links:** `gh api repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocked_by --jq '[.[] | {number, url: .html_url}]'` (or GraphQL `blockedBy(first: 50) { nodes { number url } }`).

Report any field or dependency link that GitHub could not save so the user knows what still needs attention.

## Field options

| Field | Kind | Allowed values |
|---|---|---|
| AI | Single select | AI Ready; Needs Context; Not for AI |
| Modules | Multi select | apex; core; dates; hub; infrastructure; offer; operation; performance; tracker |
| Progress | Single select | Idea; Planned; Working; Testing; Done; Stale; Canceled; Duplicate |
| Quarter | Single select, optional/unpinned | 26Q1; 26Q2; 26Q3; 26Q4; 27Q1; 27Q2; 27Q3; 27Q4 |
| Priority | Single select | Urgent; Normal |
| Start date | Date, optional | ISO date |
| Target date | Date, optional | ISO date |

Field IDs from the supplied organization configuration: AI `48097493`; Modules `48096980`; Progress `48099283`; Quarter `48101853`; Priority `23680613`; Start date `23680614`; Target date `23680615`.

Quarter is not pinned to any listed issue type. Do not set it unless the user requests it and the publishing mechanism accepts it. Its options reflect the supplied configuration and may become outdated; verify live options before native assignment when possible.

If live GitHub configuration disagrees with this catalog, use the live configuration and tell the user about the difference before publishing.
