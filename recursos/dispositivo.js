const agent = navigator.userAgent;
// El iPad se presenta como un Mac, pero con pantalla táctil.
const isAppleMobile = /iPhone|iPad|iPod/.test(agent) || /Macintosh/.test(agent) && navigator.maxTouchPoints > 1;
export const isInsideApp = /Instagram|FBA[NV]|TikTok|musical_ly|BytedanceWebview|\bLine\//i.test(agent);
const isInstalled = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isMacSafari = /Macintosh/.test(agent) && /Safari/.test(agent) && !/Chrome|Chromium|Edg|Firefox/.test(agent);

// Safari, y cualquier navegador de iPhone, puede borrar lo guardado tras siete días de uso sin entrar en la web.
// Las webs añadidas a la pantalla de inicio llevan su propia cuenta y conservan los datos.
export const mayForget = (isAppleMobile || isMacSafari) && !isInstalled;
