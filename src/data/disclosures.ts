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
];

// Unpublished reports are counted, never named, here or in comments: this file
// is public. Name a product only after its advisory or fix is public, then add
// it to `advisories` below. Counts are checked against the private research
// archive before each change (last checked 2026-12-02).
export const research = {
  summary:
    "Security reports to five open-source projects through GitHub private security advisories, HackerOne and vendor security teams.",
  policy:
    "Further reports are in coordinated disclosure. Products are named only after their advisories are public.",
};

// Named entries for /security/. Each one is public: a published advisory, a
// CVE assigned with credit, or a released fix. Severity appears only when the
// vendor published it.
export const advisories = [
  {
    id: "CVE-2026-120829",
    product: "Ansible",
    role: "Credited reporter",
    text: "Assigned by Red Hat Product Security, which credited me with the discovery. Technical details follow the public advisory.",
    severity: undefined as string | undefined,
    url: undefined as string | undefined,
    urlLabel: undefined as string | undefined,
  },
  {
    id: "GHSA-8545-x36p-gq22",
    product: "Pangolin",
    role: "Credited co-reporter",
    text: "A domain-attached redirect answered on another organization's host and on the dashboard host. Fixed in Pangolin 1.27.2.",
    severity: "High, CVSS 8.5",
    url: "https://github.com/fosrl/pangolin/security/advisories/GHSA-8545-x36p-gq22",
    urlLabel: "Read the advisory",
  },
  {
    id: "HackerOne",
    product: "AWS cfn-lint",
    role: "Reporter",
    text: "Reported through HackerOne and verified by the program. The fix shipped in cfn-lint v1.59.0.",
    severity: undefined as string | undefined,
    url: "https://github.com/aws-cloudformation/cfn-lint/releases/tag/v1.59.0",
    urlLabel: "cfn-lint v1.59.0",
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
