const API_ENDPOINT = 'https://api.webstatus.dev/v1/features/';

export const fetchFeature = async (featureId, { signal } = {}) => {
  const responde = await fetch(`${API_ENDPOINT}${encodeURIComponent(featureId)}`, {
    signal,
    cache: 'force-cache',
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
