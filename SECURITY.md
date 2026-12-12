# Security reporting

For a suspected vulnerability in Project Longtail, use GitHub's private
vulnerability reporting feature if it is enabled under this repository's
Security tab. If it is unavailable, open a minimal issue asking the maintainer
for a private contact route; do not include an exploit or sensitive data in that
public request. No private reporting address or external response time is
promised by this repository.

For a finding in another project, follow **that project's** `SECURITY.md` or
maintainer guidance. Keep reports out of this public repository until disclosure
is coordinated. Never describe a scanner hit as a confirmed vulnerability or an
upstream merge unless there is a reproducible result or actual merge artifact.

The intentionally unsafe examples under `tracks/03-upstream/fixtures/` exist
solely for local regression testing. Do not use them as production path guards.

PocketField stores data in the browser without application-level encryption.
It is not designed for patient records, secrets, or adversarial multi-user
devices. Browser storage is not a backup; export important records.
