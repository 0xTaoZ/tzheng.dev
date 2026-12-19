// Credited security disclosures, shown on the homepage, the contribution
// record and the résumé. Keep each summary to what the vendor has confirmed.
// Add the public advisory URL as `url` once the CVE record is published.
export const disclosures = [
  {
    id: "CVE-2026-120829",
    product: "Ansible",
    assigner: "Red Hat Product Security",
    summary:
      "Reported to Red Hat Product Security, which assigned the CVE and credited me with the discovery.",
    status: "Upstream fix in progress. Technical details will follow the public advisory.",
    url: undefined as string | undefined,
  },
  {
    id: "CVE-2026-147552",
    product: "Ansible",
    assigner: "Red Hat Product Security",
    summary:
      "My second Ansible finding: reported to Red Hat Product Security, which assigned a second CVE and credited me with the discovery.",
    status: "Upstream fix in progress. Technical details will follow the public advisory.",
    url: undefined as string | undefined,
  },
];

// Unpublished reports are counted, never named, here or in comments: this file
// is public. Name a product only after its advisory or fix is public, then add
// it to `advisories` below. Counts are checked against the private research
// archive before each change (last checked 2026-12-02).
export const research = {
  summary:
    "Four credited CVEs across Ansible, Pangolin and Prowler, two rated High (CVSS 8.5 and 7.6), from vulnerability reports to open-source projects through GitHub private security advisories, HackerOne, CNAs and vendor security teams.",
  policy:
    "Further reports are in coordinated disclosure. Products are named only after their advisories are public.",
};

// Named entries for /security/. Each one is public: a published advisory, a
// CVE assigned with credit, or a released fix. Severity appears only when the
// vendor or the assigning CNA published it.
export const advisories = [
  {
    id: "CVE-2026-120829",
    product: "Ansible",
    role: "Credited reporter",
    text: "Assigned by Red Hat Product Security, which credited me with the discovery. Technical details follow the public advisory.",
    severity: undefined as string | undefined,
    links: [] as { href: string; label: string }[],
  },
  {
    id: "CVE-2026-147552",
    product: "Ansible",
    role: "Credited reporter",
    text: "A second CVE in Ansible, assigned by Red Hat Product Security with credit for the discovery. Technical details follow the public advisory.",
    severity: undefined as string | undefined,
    links: [] as { href: string; label: string }[],
  },
  {
    id: "CVE-2026-155668",
    product: "Pangolin",
    role: "Credited researcher",
    text: "Incorrect authorization: a redirect attached to one organization's domain also answered on other organizations' hosts and on the dashboard host. CVE assigned by VulnCheck; fixed in Pangolin 1.27.2.",
    severity: "High, CVSS 8.5",
    links: [
      { href: "https://www.cve.org/CVERecord?id=CVE-2026-155668", label: "CVE record" },
      {
        href: "https://www.vulncheck.com/advisories/pangolin-1.25.0-rc.0-before-1.27.2-incorrect-authorization-via-redirect-hostname",
        label: "VulnCheck advisory",
      },
    ],
  },
  {
    id: "CVE-2026-155368",
    product: "Prowler",
    role: "Credited researcher",
    text: "Missing authorization on the Lighthouse AI configuration endpoints of the Prowler cloud security platform, versions 5.8.0 through 5.55.0. CVE assigned by VulnCheck.",
    severity: "High, CVSS 7.6",
    links: [{ href: "https://www.cve.org/CVERecord?id=CVE-2026-155368", label: "CVE record" }],
  },
  {
    id: "HackerOne",
    product: "AWS cfn-lint",
    role: "Reporter",
    text: "Reported through HackerOne and verified by the program. The fix shipped in cfn-lint v1.59.0.",
    severity: undefined as string | undefined,
    links: [{ href: "https://github.com/aws-cloudformation/cfn-lint/releases/tag/v1.59.0", label: "cfn-lint v1.59.0" }],
  },
];

// Merged fixes where a security scanner missed what it was meant to report.
export const scannerFixes = [
  {
    title: "Prowler read the Alibaba Cloud RDS whitelist from the wrong field, so the check always passed",
    url: "https://github.com/prowler-cloud/prowler/pull/12980",
    label: "prowler-cloud/prowler#12980",
  },
  {
    title: "Prowler missed Alibaba Cloud ECS security group rules open to ::/0 for SSH and RDP",
    url: "https://github.com/prowler-cloud/prowler/pull/12982",
    label: "prowler-cloud/prowler#12982",
  },
];
