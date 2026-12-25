export function academicService(t: (en: string, zh: string) => string) {
  const roles = [
    { url: "https://l4dc2027.control.ee.ethz.ch/home", role: t("Area Chair", "领域主席（Area Chair）"), conference: "Learning for Dynamics & Control Conference (L4DC)" },
    { url: "https://ecc27.euca-ecc.org/", role: t("Associate Editor", "副编辑（Associate Editor）"), conference: t("European Control Conference (ECC)", "欧洲控制会议（ECC）") },
  ];
  const reviews = [
    {
      label: t("Journal Reviewing", "期刊审稿"),
      venues: [
        "IEEE Transactions on Automatic Control",
        "Automatica",
        "IEEE Transactions on Control of Network Systems",
        "IEEE Transactions on Robotics",
        "IEEE Control Systems Letters",
        "IEEE Robotics and Automation Letters",
        "IEEE Open Journal of Control Systems",
        "Systems & Control Letters",
        "International Journal of Robust and Nonlinear Control",
      ],
    },
    {
      label: t("Conference Reviewing", "会议审稿"),
      venues: [
        "IEEE Conference on Decision and Control (CDC)",
        "American Control Conference (ACC)",
        "European Control Conference (ECC)",
        "Learning for Dynamics & Control Conference (L4DC)",
        "IFAC World Congress",
      ],
    },
  ];
  return { roles, reviews };
}
