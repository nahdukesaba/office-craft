Whenever a major feature is completed:

Update

Current Focus

Feature Mapping

Business Rules

Architecture Decisions

Project Memory

Implementation Patterns

AI Memory

If documentation is outdated,

documentation is a bug.

# Documentation Maintenance Checklist

Whenever a pull request changes any of the following:

- Architecture
- Folder structure
- Business rules
- API contracts
- Authentication
- Authorization
- Workflows
- Shared components
- Shared hooks
- Shared utilities
- Coding conventions
- Development workflow
- Deployment process

The same pull request should also update:

- `PROJECT_CONTEXT.md` (if applicable)
- `docs/CURRENT_FOCUS.md` (if priorities changed)
- Relevant documents under `docs/`
- `18_ARCHITECTURAL_DECISIONS.md` (if a design decision changed)
- `31_IMPLEMENTATION_PATTERNS.md` (if development patterns changed)
- `39_AI_MEMORY.md` (if project philosophy changed)

Documentation that no longer matches the codebase is considered a defect.

A feature is not complete until both implementation and documentation are in sync.

## SSO navigation contract

The Central widget launches the five managed apps through `/portal/launch?app=<code>`. Database `launch_url` remains a homepage. Central environment configuration owns managed callback allowlists and launch origins; Admin metadata edits preserve these runtime values and existing introspection secrets. SIJABU starts PKCE at `/?sso=1`; the other four apps use `/api/auth/sso/start`. Completed logout returns to the frontend origin root `/`.

Deploy Central before the app updates. Set app post-logout URIs and Central allowlists to the frontend root. Keep local and production launch origins separate. No SQL migration is required. Verify direct login, SSO, app switching, and logout across tabs after deployment.
