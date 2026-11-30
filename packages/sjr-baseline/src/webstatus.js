const API_ENDPOINT = 'https://api.webstatus.dev/v1/features/';
const BASELINE_STATUSES = ['widely', 'newly', 'limited'];

export const fetchFeature = async (featureId, { signal } = {}) => {
  const responde = await fetch(`${API_ENDPOINT}${encodeURIComponent(featureId)}`, {
    signal,
  });

  if (responde.status === 404) {
    return null; // Feature not found
  }

  if (!responde.ok) {
    throw new Error(`Failed to fetch feature: ${responde.status} ${responde.statusText}`);
  }

  const feature = await responde.json();
  return feature;
};

export const toFeatureView = (feature, featureId) => {
  if (feature === null) return { name: '', feedback: 'unknown' };

  const baselineStatus = feature.baseline?.status;
  const statusCode = BASELINE_STATUSES.includes(baselineStatus) ? baselineStatus : 'unknown';

  return {
    name: feature.name,
    browserImplementations: feature.browser_implementations,
    baselineAge: feature.baseline?.low_date,
    statusCode,
    link: `https://webstatus.dev/features/${encodeURIComponent(featureId)}`,
  };
};

export const getBrowserVersion = (implementation) => {
  return implementation?.status !== 'unavailable' && typeof implementation?.version === 'string'
    ? implementation.version.trim()
    : '';
};
