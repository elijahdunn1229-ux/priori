# PRIORI Threat Model

Status: Preliminary design

## Protected Assets

- User identities
- Email messages and attachments
- OAuth tokens
- AI summaries and drafts
- Application credentials

## Threats and Mitigations

Unauthorized access:
Authentication and authorization.

Cross-account exposure:
Server-side ownership verification.

Token compromise:
Encryption and revocation.

Prompt injection:
Treat email content as untrusted data.

Unauthorized actions:
Require explicit user approval.

Resource exhaustion:
Rate limits, timeouts and quotas.

Sensitive logging:
Exclude private content and credentials.

Dependency compromise:
Regular security reviews.

Review this document whenever new integrations
or permissions are introduced.
