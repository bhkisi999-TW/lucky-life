const paths = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  wallet: '<path d="M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v12H5a2 2 0 0 1-2-2V6m17 6h-5a2 2 0 0 0 0 4h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M9.5 3h5l.7 2.4 2 .9 2.3-.7 2.5 4.3-1.7 1.7v2.2l1.7 1.7-2.5 4.3-2.3-.7-2 .9-.7 2.4h-5l-.7-2.4-2-.9-2.3.7L2 15.5l1.7-1.7v-2.2L2 9.9l2.5-4.3 2.3.7 2-.9Z" transform="translate(1 1) scale(.92)"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12m0-12H8.5A2.5 2.5 0 1 1 11 5.5Zm0 0h3.5A2.5 2.5 0 1 0 13 5.5Z"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-12 5 3 3 5-5"/>',
  external: '<path d="M13 5h6v6M19 5l-9 9m9 0v5H5V5h5"/>',
  capsule: '<path d="M9 4a5 5 0 0 0-5 5v6a5 5 0 0 0 10 0V9a5 5 0 0 0-5-5Z" transform="rotate(35 12 12) translate(3)"/><path d="m8.7 9.6 7.1 5"/>',
  list: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  book: '<path d="M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1 0-4h13M9 7h6m-6 4h4"/>',
  message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.7-3.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9 12h.01m3.5 0h.01m3.5 0h.01" stroke-width="2.5"/>',
  sparkles: '<path d="M11 3c.7 5 2 6.3 7 7-5 .7-6.3 2-7 7-.7-5-2-6.3-7-7 5-.7 6.3-2 7-7Zm7 11c.3 2.6 1.1 3.4 4 4-2.9.6-3.7 1.4-4 4-.3-2.6-1.1-3.4-4-4 2.9-.6 3.7-1.4 4-4ZM19 2v4m-2-2h4"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-15a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 7v10M7 12h10"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/>',
};

export function icon(name) {
  return `<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg></span>`;
}
