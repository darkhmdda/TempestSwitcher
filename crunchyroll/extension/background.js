// Tempest Switcher CR · menú del icono de la extensión (clic derecho):
// "Desactivar Tempest Switcher" / "Activar Tempest Switcher".
// El estado se guarda en chrome.storage.local y las pestañas de
// Crunchyroll abiertas se apagan o encienden al momento, sin recargar.

const MENU_ID = 'tempest-toggle';
const KEY = 'enabled';

async function isEnabled() {
  const data = await chrome.storage.local.get(KEY);
  return data[KEY] !== false;
}

async function refresh() {
  const on = await isEnabled();
  chrome.contextMenus.update(MENU_ID, {
    title: on ? 'Desactivar Tempest Switcher' : 'Activar Tempest Switcher'
  }, () => void chrome.runtime.lastError);
  await chrome.action.setBadgeText({ text: on ? '' : 'OFF' });
  await chrome.action.setBadgeBackgroundColor({ color: '#555555' });
  await chrome.action.setTitle({
    title: on ? 'Tempest Switcher CR' : 'Tempest Switcher CR (desactivado)'
  });
}

function createMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: 'Desactivar Tempest Switcher',
      contexts: ['action']
    }, () => {
      void chrome.runtime.lastError;
      refresh();
    });
  });
}

chrome.runtime.onInstalled.addListener(createMenu);
chrome.runtime.onStartup.addListener(createMenu);

chrome.contextMenus.onClicked.addListener(async info => {
  if (info.menuItemId !== MENU_ID) return;
  await chrome.storage.local.set({ [KEY]: !(await isEnabled()) });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[KEY]) refresh();
});
