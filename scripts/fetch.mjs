const GRAPHQL_URL = "https://api.github.com/graphql";

const request = async (url, options = {}) => {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
};

export const fetchData = async (profile, token) => {
  const headers = { Authorization: `Bearer ${token}`, "User-Agent": "profile-readme" };
  const query = async (body, variables) => {
    const result = await request(GRAPHQL_URL, { method: "POST", headers, body: JSON.stringify({ query: body, variables }) });
    if (result.errors) throw new Error(result.errors[0].message);
    return result.data.user;
  };
  const calendar = "contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}";
  const user = await query(
    `query($login:String!){user(login:$login){contributionsCollection{contributionYears ${calendar}} repositories(ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,first:100){nodes{name stargazerCount}} publicRepos:repositories(ownerAffiliations:OWNER,privacy:PUBLIC){totalCount}}}`,
    { login: profile.login },
  );
  const toDays = (collection) => collection.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
  const today = new Date().toISOString().slice(0, 10);
  const years = [];
  for (const year of user.contributionsCollection.contributionYears) {
    const result = await query(
      `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){${calendar}}}}`,
      { login: profile.login, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
    );
    years.push({ year, total: result.contributionsCollection.contributionCalendar.totalContributions, days: toDays(result.contributionsCollection).filter((day) => day.date <= today) });
  }
  const downloads = {};
  for (const name of profile.packages) {
    downloads[name] = (await request(`https://api.npmjs.org/downloads/point/last-month/${name}`)).downloads;
  }
  const stars = Object.fromEntries(user.repositories.nodes.map((repository) => [repository.name, repository.stargazerCount]));

  return {
    today,
    lastYear: { total: user.contributionsCollection.contributionCalendar.totalContributions, days: toDays(user.contributionsCollection) },
    years,
    stars,
    totalStars: Object.values(stars).reduce((total, count) => total + count, 0),
    publicRepos: user.publicRepos.totalCount,
    downloads,
  };
};
