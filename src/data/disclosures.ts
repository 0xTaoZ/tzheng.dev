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

// Unpublished reports are counted, never named. Name a product only after its
// advisory is public, then move it into `disclosures` above. Counts verified
// 2026-11-29 against the private research archive: reports to ansible-lint,
// Prowler, Pangolin, AionUi and cfn-lint; released fixes in cfn-lint v1.59.0
// and Prowler #13379.
export const research = {
  summary:
    "Since October 2026 I have reported security issues to five open-source projects through GitHub private security advisories, HackerOne and vendor security teams. Two reports have led to released fixes.",
  policy: "Products are named here only after their advisory is public.",
};
