# PRIORI Security Policy

Status: Development requirements

## Security Requirements

- Encrypt production network communication.
- Never store user email passwords.
- Keep credentials outside frontend code.
- Encrypt OAuth tokens at rest.
- Enforce authentication and account isolation.
- Validate untrusted input.
- Exclude sensitive data from logs.
- Apply request limits and usage quotas.
- Support token revocation.
- Review dependency vulnerabilities.

## Production Release Gate

Complete authentication, authorization, privacy
controls and security testing before processing
real customer data.

Establish a vulnerability reporting channel
before public launch.
