import { getCouncil } from './plugins/citycouncil/CityCouncil.js';

// The site rebuilds daily. A Cloud API outage must not block unrelated pages.
// An empty snapshot tells the browser to fetch the directory directly.
export default async function () {
  try {
    const council = await getCouncil({}, AbortSignal.timeout(45000));
    return { councilSnapshot: JSON.stringify(council) };
  } catch (error) {
    console.warn('Council directory deferred to the browser:', error.message);
    return { councilSnapshot: '[]' };
  }
}
