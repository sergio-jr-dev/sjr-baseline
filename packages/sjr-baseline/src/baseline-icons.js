import limitedIcon from './assets/baselineIcons/limited.svg?raw';
import newlyIcon from './assets/baselineIcons/newly.svg?raw';
import noDataIcon from './assets/baselineIcons/no-data.svg?raw';
import widelyIcon from './assets/baselineIcons/widely.svg?raw';
import chromeIcon from './assets/browserIcons/chrome.svg?raw';
import edgeIcon from './assets/browserIcons/edge.svg?raw';
import firefoxIcon from './assets/browserIcons/firefox.svg?raw';
import safariIcon from './assets/browserIcons/safari.svg?raw';
import checkVersionIcon from './assets/checkVersion.svg?raw';
import unknownVersionIcon from './assets/unknownVersion.svg?raw';

export const BASELINE_ICONS_RAW = {
  widely: widelyIcon.trim(),
  limited: limitedIcon.trim(),
  newly: newlyIcon.trim(),
  noData: noDataIcon.trim(),
};

export const BROWSERS = {
  chrome: {
    name: 'Chrome',
    icon: chromeIcon.trim(),
    mobile: { id: 'chrome_android', platform: 'Android' },
  },
  edge: { name: 'Edge', icon: edgeIcon.trim() },
  firefox: {
    name: 'Firefox',
    icon: firefoxIcon.trim(),
    mobile: { id: 'firefox_android', platform: 'Android' },
  },
  safari: {
    name: 'Safari',
    icon: safariIcon.trim(),
    mobile: { id: 'safari_ios', platform: 'iOS' },
  },
};

export const UNKNOWN_VERSION_ICON_RAW = unknownVersionIcon.trim();

export const CHECK_VERSION_ICON_RAW = checkVersionIcon.trim();
