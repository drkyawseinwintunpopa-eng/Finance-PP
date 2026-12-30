/**
 * Popa Mountain Park & Minzontaung Wildlife Sanctuary — Budget Hub API (v4.4)
 * Bound to: HUB - Dashboard Added
 * Includes:
 *  - Dynamic header row detection (skips title banners in Row 1+)
 *  - ACCOUNT_TITLES + 02_Chart_of_Accounts enrichment
 *  - Sheet GID discovery + server-side grouping & accent metadata:
 *      • Outgoing (ထွက်စာများ): Database -> ဌာနစိတ်ထွက်စာများ, Monthly-Database -> လစဉ်ထွက်စာ
 *      • Quick Access: all "Form-" sheets + "DL-စာရင်း"
 *      • လစာ&ဝန်ထမ်း HUB: exact 22 specified sheets (core / ledger / analysis / staff)
 *  - Form-ဌစ-၁၀ mirror page (form10Get / form10Save)
 *  - Form-ဌစ-၆ monthly cash statement (form6Get / form6Save), data kept in the Form6_Data tab
 */

const API_VERSION  = '4.4';
const APP_PASSWORD = 'Popa@2026';
const FISCAL_YEAR  = '2026-2027';

const SHEET_NAMES = {
  popa: {
    allocation: '03_Alloc_Ledger',
    expense:    '04_Exp_Ledger'
  },
  minzontaung: {
    allocation: '10_MZT_Alloc_Ledger',
    expense:    '11_MZT_Exp_Ledger'
  }
};

const OUTGOING_SHEETS = [
  { sheetName: 'Database',         label: 'ဌာနစိတ်ထွက်စာများ', aliases: ['database'], accent: 'amber' },
  { sheetName: 'Monthly-Database', label: 'လစဉ်ထွက်စာ',        aliases: ['monthly-database', 'montly-database'], accent: 'orange' }
];

const HUB_SHEETS = [
  '00_Data_Entry_Dashboard',
  '01_Dashboard',
  '02_Chart_of_Accounts',
  '09_Guide_Lists',
  'Guidelines',
  '03_Alloc_Ledger',
  '04_Exp_Ledger',
  '10_MZT_Alloc_Ledger',
  '11_MZT_Exp_Ledger',
  '05_Monthly_Pivot_12M',
  '06_CarryOver_12M',
  '07_Account_Card',
  '08_Audit_Fix_Log',
  '12_Park_View',
  '13_Park_Compare',
  '14_Monthly_Report_PM',
  '15_Drawing_Limit',
  '16_Daily_Wage',
  '17_MZT_Check',
  'လစာတိုး-နှစ်တိုး',
  'လစာနှုန်းထား',
  'ဝန်ထမ်းရေးရာ'
];

const PARKS = [
  { key: 'popa',        labelMy: 'ပုပ္ပားတောင်ဥယျာဉ်',     labelEn: 'Popa Mountain Park',            accent: 'green' },
  { key: 'minzontaung', labelMy: 'မင်းစုံတောင်ဘေးမဲ့တော', labelEn: 'Minzontaung Wildlife Sanctuary', accent: 'blue' }
];

const MONTHS = [
  { key: '2026-04', label: 'Apr', quarter: 'Q1' },
  { key: '2026-05', label: 'May', quarter: 'Q1' },
  { key: '2026-06', label: 'Jun', quarter: 'Q1' },
  { key: '2026-07', label: 'Jul', quarter: 'Q2' },
  { key: '2026-08', label: 'Aug', quarter: 'Q2' },
  { key: '2026-09', label: 'Sep', quarter: 'Q2' },
  { key: '2026-10', label: 'Oct', quarter: 'Q3' },
  { key: '2026-11', label: 'Nov', quarter: 'Q3' },
  { key: '2026-12', label: 'Dec', quarter: 'Q3' },
  { key: '2027-01', label: 'Jan', quarter: 'Q4' },
  { key: '2027-02', label: 'Feb', quarter: 'Q4' },
  { key: '2027-03', label: 'Mar', quarter: 'Q4' }
];

const ALLOC_TYPES = [
  { name: 'မူလချထားငွေ',       sign:  1, note: 'Initial Budget' },
  { name: 'ထပ်တိုးခွဲဝေငွေ',    sign:  1, note: 'Supplementary' },
  { name: 'လွှဲပြောင်းရငွေ',     sign:  1, note: 'Transfer In' },
  { name: 'လွှဲပြောင်းထွက်ငွေ',  sign: -1, note: 'Transfer Out' },
  { name: 'ပြန်အပ်ငွေ',          sign: -1, note: 'Return / Surrender' },
  { name: 'Initial Budget',     sign:  1, note: 'Original allocation' },
  { name: 'Supplementary',      sign:  1, note: 'Additional funds' },
  { name: 'Transfer In',        sign:  1, note: 'Funds transferred in' },
  { name: 'Transfer Out',       sign: -1, note: 'Funds transferred out' },
  { name: 'Return / Surrender', sign: -1, note: 'Returned funds' }
];

const ACCOUNT_TITLES = {
  '0101':   { title: 'လစာ', fundType: 'သာမန်' },
  '0102':   { title: 'စရိတ်ချီးမြှင့်ငွေ', fundType: 'သာမန်' },
  '0201':   { title: 'ပြည်တွင်းခရီးစရိတ်', fundType: 'သာမန်' },
  '0301-O': { title: 'အခြား (၀၃၀၀ အောက်)', fundType: 'သာမန်' },
  '0301-W': { title: 'လုပ်အားခ', fundType: 'သာမန်' },
  '0302':   { title: 'အခွန်အခ', fundType: 'သာမန်' },
  '0303':   { title: 'ကုန်ကြမ်းနှင့် စာရေးကိရိယာ', fundType: 'သာမန်' },
  '0304':   { title: 'ရုံးသုံးစရိတ်', fundType: 'သာမန်' },
  '0305':   { title: 'စာပုံနှိပ်နှင့် ကြော်ငြာ', fundType: 'သာမန်' },
  '0306':   { title: 'ဓါတ်ဆီ၊စက်ဆီ၊ချောဆီ', fundType: 'သာမန်' },
  '0307':   { title: 'ပြုပြင်ထိန်းသိမ်းစရိတ်', fundType: 'သာမန်' },
  '0308':   { title: 'လျှပ်စစ်နှင့် ရေစရိတ်', fundType: 'သာမန်' },
  '0401':   { title: 'မတည်အသုံးစရိတ် / တည်ဆောက်ရေး', fundType: 'မတည်' }
};

const BRAND_META = {
  titleMy: 'ပုပ္ပားတောင်ဥယျာဉ်နှင့် မင်းစုံတောင်ဘေးမဲ့တော',
  titleEn: 'Popa Mountain Park & Minzontaung Wildlife Sanctuary',
  subtitleMy: 'ဘဏ္ဍာရေး၊ ထွက်စာ၊ Form/Print နှင့် လစာဝန်ထမ်း စီမံခန့်ခွဲမှု ဗဟိုဌာန',
  subtitleEn: 'Unified Budget, Outgoing Letters, Forms & Staff Finance Hub',
  themePreset: 'chrome-dark-pastel-v4.4'
};

// ---- HTTP Entry Points ----

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.action === 'report') {
      if (!verifyToken_(p.token)) {
        return json_({ ok: false, code: 'AUTH', error: 'Session expired or invalid token' });
      }
      return json_(buildReportResponse_());
    }
    if (p.action === 'gids') {
      if (!verifyToken_(p.token)) {
        return json_({ ok: false, code: 'AUTH', error: 'Session expired or invalid token' });
      }
      const meta = getSheetGids_();
      return json_({
        ok: true,
        apiVersion: API_VERSION,
        brand: BRAND_META,
        sheetId: meta.sheetId,
        sheetGids: meta.gids,
        sheetList: meta.list,
        sheetCounts: meta.counts,
        outgoingSheets: meta.outgoingSheets,
        quickAccessSheets: meta.quickAccessSheets,
        hubSheets: meta.hubSheets
      });
    }
    return json_({
      ok: true,
      apiVersion: API_VERSION,
      status: 'Popa Budget Hub API is running',
      fiscalYear: FISCAL_YEAR,
      brand: BRAND_META
    });
  } catch (err) {
    return json_({ ok: false, code: 'SERVER', error: err.message });
  }
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const body = JSON.parse(raw);

    if (body.action === 'login') {
      return handleLogin_(body);
    }
    if (body.action === 'addEntry') {
      if (!verifyToken_(body.token)) {
        return json_({ ok: false, code: 'AUTH', error: 'Session expired or invalid token' });
      }
      return handleAddEntry_(body);
    }
    if (body.action === 'updateEntry' || body.action === 'deleteEntry') {
      if (!verifyToken_(body.token)) {
        return json_({ ok: false, code: 'AUTH', error: 'Session expired or invalid token' });
      }
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try { return handleChangeEntry_(body); } finally { lock.releaseLock(); }
    }
    if (['salaryGet', 'salarySave', 'monthlyGet', 'monthlySave', 'carryGet', 'carrySave', 'dlGet', 'dlSave', 'form10Get', 'form10Save', 'form6Get', 'form6Save'].indexOf(body.action) > -1) {
      if (!verifyToken_(body.token)) {
        return json_({ ok: false, code: 'AUTH', error: 'Session expired or invalid token' });
      }
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        return /^form10/.test(body.action) ? handleForm10_(body)
          : /^form6/.test(body.action) ? handleForm6_(body) : handleSalary_(body);
      } finally { lock.releaseLock(); }
    }
    return json_({ ok: false, code: 'BAD_ACTION', error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, code: 'SERVER', error: err.message });
  }
}

// ---- Auth ----

function handleLogin_(body) {
  if (String(body.password || '') !== APP_PASSWORD) {
    return json_({ ok: false, code: 'AUTH', error: 'Wrong password' });
  }
  const token = Utilities.getUuid();
  const ttlSec = 21600;
  CacheService.getScriptCache().put('tok_' + token, '1', ttlSec);
  PropertiesService.getScriptProperties().setProperty('tok_' + token, String(Date.now() + ttlSec * 1000));
  return json_({ ok: true, apiVersion: API_VERSION, token: token, expiresAt: Date.now() + ttlSec * 1000 });
}

function verifyToken_(token) {
  if (!token) return false;
  if (CacheService.getScriptCache().get('tok_' + token) === '1') return true;
  const exp = Number(PropertiesService.getScriptProperties().getProperty('tok_' + token) || 0);
  return exp > Date.now();
}

// ---- Sheet Grouping, Sub-Groups & Accent Metadata ----

function isQuickAccessSheet_(name) {
  const s = String(name || '').trim();
  return /^Form-/i.test(s) || /^DL-စာရင်း/i.test(s);
}

function findOutgoingMeta_(name) {
  const key = String(name || '').trim().toLowerCase();
  return OUTGOING_SHEETS.find(item => item.aliases.includes(key)) || null;
}

function hubSubGroup_(name) {
  const s = String(name || '').trim();
  if (/^(00_|01_|02_|09_|Guidelines)/.test(s)) return { subGroup: 'core',     accent: 'blue' };
  if (/Ledger/.test(s))                        return { subGroup: 'ledger',   accent: 'green' };
  if (/^(05_|06_|07_|08_|12_|13_|14_|15_|16_|17_)/.test(s)) return { subGroup: 'analysis', accent: 'amber' };
  return { subGroup: 'staff', accent: 'rose' };
}

function getSheetGids_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const gids = {};
  const list = [];
  const outgoingSheets = [];
  const quickAccessSheets = [];
  const hubSheets = [];
  const hubSet = new Set(HUB_SHEETS.map(n => n.trim()));
  let vehiclesCount = 0;
  let otherCount = 0;

  ss.getSheets().forEach(s => {
    const name = s.getName();
    const trimmed = name.trim();
    const gid = s.getSheetId();
    gids[name] = gid;

    const outMeta = findOutgoingMeta_(name);
    let group = 'other';
    let subGroup = 'other';
    let accent = 'slate';
    let label = name;

    if (outMeta) {
      group = 'outgoing';
      subGroup = 'outgoing';
      accent = outMeta.accent || 'amber';
      label = outMeta.label;
      outgoingSheets.push({ name: name, label: outMeta.label, gid: gid, accent: accent });
    } else if (isQuickAccessSheet_(name)) {
      group = 'quick_access';
      subGroup = /^DL-/i.test(trimmed) ? 'dl' : 'form';
      accent = subGroup === 'dl' ? 'amber' : 'cyan';
      quickAccessSheets.push(name);
    } else if (hubSet.has(trimmed)) {
      group = 'hub';
      const sub = hubSubGroup_(trimmed);
      subGroup = sub.subGroup;
      accent = sub.accent;
      hubSheets.push(name);
    } else if (/ယာဉ်|တိရစ္ဆာန်/.test(trimmed)) {
      group = 'vehicles';
      subGroup = 'vehicles';
      accent = 'indigo';
      vehiclesCount++;
    } else {
      otherCount++;
    }

    list.push({ name: name, label: label, gid: gid, group: group, subGroup: subGroup, accent: accent });
  });

  // Preserve exact requested order for Outgoing sheets
  const outOrder = {};
  OUTGOING_SHEETS.forEach((item, i) => {
    item.aliases.forEach(a => { outOrder[a] = i; });
  });
  outgoingSheets.sort((a, b) => {
    const ia = outOrder[a.name.trim().toLowerCase()] !== undefined ? outOrder[a.name.trim().toLowerCase()] : 99;
    const ib = outOrder[b.name.trim().toLowerCase()] !== undefined ? outOrder[b.name.trim().toLowerCase()] : 99;
    return ia - ib;
  });

  // Preserve exact requested order for HUB sheets
  const orderMap = {};
  HUB_SHEETS.forEach((n, i) => { orderMap[n.trim()] = i; });
  hubSheets.sort((a, b) => {
    const ia = orderMap[a.trim()] !== undefined ? orderMap[a.trim()] : 999;
    const ib = orderMap[b.trim()] !== undefined ? orderMap[b.trim()] : 999;
    return ia - ib;
  });

  return {
    sheetId: ss.getId(),
    gids: gids,
    list: list,
    counts: {
      total: list.length,
      outgoing: outgoingSheets.length,
      quickAccess: quickAccessSheets.length,
      hub: hubSheets.length,
      vehicles: vehiclesCount,
      other: otherCount
    },
    outgoingSheets: outgoingSheets,
    quickAccessSheets: quickAccessSheets,
    hubSheets: hubSheets
  };
}

// ---- Helpers ----

function quarterFromMonth_(monthKey) {
  const m = String(monthKey || '').slice(0, 7);
  if (['2026-04', '2026-05', '2026-06'].includes(m)) return 'Q1';
  if (['2026-07', '2026-08', '2026-09'].includes(m)) return 'Q2';
  if (['2026-10', '2026-11', '2026-12'].includes(m)) return 'Q3';
  if (['2027-01', '2027-02', '2027-03'].includes(m)) return 'Q4';
  return '';
}

function findCol_(headers, candidates) {
  for (const cand of candidates) {
    const idx = headers.findIndex(h => h === cand);
    if (idx !== -1) return idx;
  }
  for (const cand of candidates) {
    const idx = headers.findIndex(h => h.includes(cand));
    if (idx !== -1) return idx;
  }
  return -1;
}

function findHeaderRow_(data) {
  const maxScan = Math.min(data.length, 15);
  for (let r = 0; r < maxScan; r++) {
    const rowLower = data[r].map(h => String(h || '').trim().toLowerCase());
    const hasTxnId = rowLower.some(h => h === 'txn_id' || h.includes('txn_id'));
    const hasAccount = rowLower.some(h => h.includes('account_id') || h.includes('account'));
    const hasAmount = rowLower.some(h => h.includes('amount_mmk') || h.includes('amount'));
    if (hasTxnId || (hasAccount && hasAmount)) {
      return r;
    }
  }
  return 0;
}

function nextTxnId_(sh, prefix, dataStartRow) {
  // Highest number used + 1, so IDs are never repeated after a delete
  let max = Math.max(0, sh.getLastRow() - dataStartRow);
  const re = new RegExp('^' + prefix + '-(\\d+)$');
  sh.getDataRange().getValues().forEach(row => row.forEach(v => {
    const m = re.exec(String(v).trim());
    if (m) max = Math.max(max, Number(m[1]));
  }));
  return prefix + '-' + String(max + 1).padStart(4, '0');
}

function isMeaninglessTitle_(id, title) {
  const t = String(title || '').trim();
  const k = String(id || '').trim();
  if (!t) return true;
  if (t.toLowerCase() === k.toLowerCase()) return true;
  return /^[\d\s\-–—._/]+$/.test(t);
}

// Corrected account names: these override older text in the sheets
const TITLE_FIXES = { '0303':'ငှားရမ်းခ', '0304':'သယ်ယူပို့ဆောင်ခ', '0305':'ရုံးအသုံးအဆောင်', '0307':'တယ်လီဖုန်း', '0308':'လျှပ်စစ်ဓါတ်အားခ', '0403':'လမ်းများ', '0506':'ပညာပေးသင်တန်း' };

function resolveAccountMeta_(id, sheetTitle, sheetFundType, coaMap) {
  const key = String(id || '').trim();
  const coa = (coaMap && coaMap[key]) || null;
  const fallback = ACCOUNT_TITLES[key] || null;

  let title = '';
  if (TITLE_FIXES[key]) {
    title = TITLE_FIXES[key];
  } else if (!isMeaninglessTitle_(key, sheetTitle)) {
    title = String(sheetTitle).trim();
  } else if (coa && !isMeaninglessTitle_(key, coa.title)) {
    title = String(coa.title).trim();
  } else if (fallback && !isMeaninglessTitle_(key, fallback.title)) {
    title = String(fallback.title).trim();
  } else {
    title = key;
  }

  const fundType = String(sheetFundType || '').trim()
    || (coa && String(coa.fundType || '').trim())
    || (fallback && String(fallback.fundType || '').trim())
    || '';

  return { title: title, fundType: fundType };
}

function readChartOfAccounts_() {
  const map = {};
  Object.keys(ACCOUNT_TITLES).forEach(id => {
    map[id] = {
      id: id,
      title: ACCOUNT_TITLES[id].title,
      fundType: ACCOUNT_TITLES[id].fundType
    };
  });

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('02_Chart_of_Accounts');
  if (!sh) return map;
  const data = sh.getDataRange().getValues();
  if (data.length < 2) return map;

  let hIdx = 0;
  for (let r = 0; r < Math.min(data.length, 15); r++) {
    const rowLower = data[r].map(h => String(h || '').trim().toLowerCase());
    if (rowLower.some(h => h.includes('account_id'))) {
      hIdx = r;
      break;
    }
  }

  const headers = data[hIdx].map(h => String(h || '').trim().toLowerCase());
  const iId = findCol_(headers, ['account_id']);
  const iTitle = findCol_(headers, ['ခေါင်းစဉ်အမည်', 'title']);
  const iFund = findCol_(headers, ['အမျိုးအစား', 'fund type', 'fund_type']);
  if (iId < 0) return map;

  for (let r = hIdx + 1; r < data.length; r++) {
    const id = String(data[r][iId] || '').trim();
    if (!id) continue;
    const rawTitle = iTitle >= 0 ? String(data[r][iTitle] || '').trim() : '';
    const rawFund = iFund >= 0 ? String(data[r][iFund] || '').trim() : '';
    const prev = map[id] || { id: id, title: id, fundType: '' };
    map[id] = {
      id: id,
      title: !isMeaninglessTitle_(id, rawTitle) ? rawTitle : prev.title,
      fundType: rawFund || prev.fundType
    };
  }
  Object.keys(TITLE_FIXES).forEach(id => { if (map[id]) map[id].title = TITLE_FIXES[id]; });
  return map;
}

// ---- Read / Build Report ----

function readLedger_(sheetName, parkKey, kind, coaMap) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return [];
  const data = sh.getDataRange().getValues();
  if (data.length < 2) return [];

  const hIdx = findHeaderRow_(data);
  const headers = data[hIdx].map(h => String(h || '').trim().toLowerCase());

  const iId       = findCol_(headers, ['txn_id', 'id']);
  const iFy       = findCol_(headers, ['ဘဏ္ဍာနှစ်', 'fy']);
  const iMonth    = findCol_(headers, ['month_key', 'month']);
  const iQuarter  = findCol_(headers, ['quarter']);
  const iDate     = findCol_(headers, ['txn_date', 'date', 'ရက်စွဲ']);
  const iAccount  = findCol_(headers, ['account_id', 'account', 'code']);
  const iTitle    = findCol_(headers, ['ခေါင်းစဉ်အမည်', 'title', 'အမည်']);
  const iFundType = findCol_(headers, ['အမျိုးအစား (auto)', 'fund_type', 'အမျိုးအစား']);
  const iType     = findCol_(headers, ['alloc_type', 'type']);
  const iAmount   = findCol_(headers, ['amount_mmk', 'amount', 'mmk', 'ပမာဏ']);
  const iRef      = findCol_(headers, ['အမိန့်စာအမှတ်', 'order ref', 'ref', 'voucher', 'စာအမှတ်']);
  const iAudit    = findCol_(headers, ['source_cell_audit', 'audit']);
  const iNote     = findCol_(headers, ['မှတ်ချက်', 'note', 'desc', 'comment']);

  const out = [];
  for (let r = hIdx + 1; r < data.length; r++) {
    const row = data[r];
    const acc = iAccount >= 0 ? String(row[iAccount] || '').trim() : '';
    const rawAmt = iAmount >= 0 ? row[iAmount] : 0;
    const amt = Number(String(rawAmt === null || rawAmt === undefined ? '' : rawAmt).replace(/,/g, '').trim());
    if (!acc && (!isFinite(amt) || amt === 0)) continue;

    let dStr = '';
    if (iDate >= 0 && row[iDate]) {
      const d = row[iDate];
      dStr = (d instanceof Date)
        ? Utilities.formatDate(d, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd')
        : String(d).trim();
    }

    // Sheets may turn "2027-01" into a date cell, so read both kinds
    const mCell = iMonth >= 0 ? row[iMonth] : '';
    const mStr = mCell instanceof Date
      ? Utilities.formatDate(mCell, ss.getSpreadsheetTimeZone(), 'yyyy-MM')
      : mCell ? String(mCell).trim().slice(0, 7)
      : (dStr ? dStr.slice(0, 7) : '');

    const rawTitle = iTitle >= 0 ? String(row[iTitle] || '').trim() : '';
    const rawFundType = iFundType >= 0 ? String(row[iFundType] || '').trim() : '';
    const meta = resolveAccountMeta_(acc, rawTitle, rawFundType, coaMap);

    out.push({
      id:        iId >= 0 ? String(row[iId] || '').trim() : '',
      fy:        iFy >= 0 ? String(row[iFy] || '').trim() : FISCAL_YEAR,
      sheet:     sheetName,
      row:       r + 1,
      park:      parkKey,
      kind:      kind,
      date:      dStr,
      month:     mStr,
      quarter:   iQuarter >= 0 && row[iQuarter] ? String(row[iQuarter]).trim() : quarterFromMonth_(mStr),
      account:   acc,
      title:     meta.title,
      fundType:  meta.fundType,
      allocType: iType >= 0 ? String(row[iType] || '').trim() : '',
      amount:    isFinite(amt) ? amt : 0,
      ref:       iRef >= 0 ? String(row[iRef] || '').trim() : '',
      audit:     iAudit >= 0 ? String(row[iAudit] || '').trim() : '',
      note:      iNote >= 0 ? String(row[iNote] || '').trim() : ''
    });
  }
  return out;
}

function buildReportResponse_() {
  const coaMap = readChartOfAccounts_();
  const sheetMeta = getSheetGids_();

  const txs = []
    .concat(readLedger_(SHEET_NAMES.popa.allocation, 'popa', 'allocation', coaMap))
    .concat(readLedger_(SHEET_NAMES.popa.expense, 'popa', 'expense', coaMap))
    .concat(readLedger_(SHEET_NAMES.minzontaung.allocation, 'minzontaung', 'allocation', coaMap))
    .concat(readLedger_(SHEET_NAMES.minzontaung.expense, 'minzontaung', 'expense', coaMap));

  const accMap = Object.assign({}, coaMap);
  txs.forEach(x => {
    if (!x.account) return;
    const meta = resolveAccountMeta_(x.account, x.title, x.fundType, coaMap);
    if (!accMap[x.account]) {
      accMap[x.account] = { id: x.account, title: meta.title, fundType: meta.fundType };
    } else {
      const prevMeta = resolveAccountMeta_(x.account, accMap[x.account].title, accMap[x.account].fundType, coaMap);
      accMap[x.account] = {
        id: x.account,
        title: !isMeaninglessTitle_(x.account, prevMeta.title) ? prevMeta.title : meta.title,
        fundType: prevMeta.fundType || meta.fundType
      };
    }
  });
  const accounts = Object.values(accMap).sort((a, b) => a.id.localeCompare(b.id));

  const buildPark = (p) => {
    const pTxs = txs.filter(x => x.park === p.key);
    let allocated = 0, spent = 0, allocCount = 0, expCount = 0;
    const byAcc = {}, byMon = {};
    accounts.forEach(a => {
      byAcc[a.id] = { id: a.id, title: a.title, fundType: a.fundType, allocated: 0, spent: 0, balance: 0, utilization: 0 };
    });
    MONTHS.forEach(m => {
      byMon[m.key] = { key: m.key, label: m.label, quarter: m.quarter, allocated: 0, spent: 0 };
    });

    pTxs.forEach(x => {
      if (x.kind === 'allocation') {
        allocated += x.amount;
        allocCount++;
        if (byAcc[x.account]) byAcc[x.account].allocated += x.amount;
        if (byMon[x.month]) byMon[x.month].allocated += x.amount;
      } else {
        spent += x.amount;
        expCount++;
        if (byAcc[x.account]) byAcc[x.account].spent += x.amount;
        if (byMon[x.month]) byMon[x.month].spent += x.amount;
      }
    });

    const byAccount = Object.values(byAcc).map(a => ({
      ...a,
      balance: a.allocated - a.spent,
      utilization: a.allocated > 0 ? a.spent / a.allocated : 0
    }));

    return {
      key: p.key, labelMy: p.labelMy, labelEn: p.labelEn, accent: p.accent,
      allocated, spent, balance: allocated - spent,
      utilization: allocated > 0 ? spent / allocated : 0,
      allocCount, expCount,
      byAccount,
      byMonth: Object.values(byMon)
    };
  };

  const parks = PARKS.map(buildPark);
  const combAlloc = parks.reduce((s, p) => s + p.allocated, 0);
  const combSpent = parks.reduce((s, p) => s + p.spent, 0);

  const combined = {
    key: 'combined', labelMy: 'စုစုပေါင်း (နှစ်ခုလုံး)', labelEn: 'Combined Total', accent: 'purple',
    allocated: combAlloc, spent: combSpent, balance: combAlloc - combSpent,
    utilization: combAlloc > 0 ? combSpent / combAlloc : 0,
    allocCount: parks.reduce((s, p) => s + p.allocCount, 0),
    expCount:   parks.reduce((s, p) => s + p.expCount, 0),
    byAccount: accounts.map(a => {
      const al = parks.reduce((s, p) => s + ((p.byAccount.find(x => x.id === a.id) || {}).allocated || 0), 0);
      const sp = parks.reduce((s, p) => s + ((p.byAccount.find(x => x.id === a.id) || {}).spent || 0), 0);
      return { id: a.id, title: a.title, fundType: a.fundType, allocated: al, spent: sp, balance: al - sp, utilization: al > 0 ? sp / al : 0 };
    }),
    byMonth: MONTHS.map(m => ({
      key: m.key, label: m.label, quarter: m.quarter,
      allocated: parks.reduce((s, p) => s + ((p.byMonth.find(x => x.key === m.key) || {}).allocated || 0), 0),
      spent:     parks.reduce((s, p) => s + ((p.byMonth.find(x => x.key === m.key) || {}).spent || 0), 0)
    }))
  };

  return {
    ok: true,
    apiVersion: API_VERSION,
    config: {
      fiscalYear: FISCAL_YEAR,
      brand: BRAND_META,
      parks: PARKS,
      months: MONTHS,
      allocTypes: ALLOC_TYPES,
      accounts: accounts,
      sheetId: sheetMeta.sheetId,
      sheetGids: sheetMeta.gids,
      sheetList: sheetMeta.list,
      sheetCounts: sheetMeta.counts,
      outgoingSheets: sheetMeta.outgoingSheets,
      quickAccessSheets: sheetMeta.quickAccessSheets,
      hubSheets: sheetMeta.hubSheets
    },
    report: { parks: parks, combined: combined, transactions: txs, reconcile: null }
  };
}

// ---- Add Entry ----

function handleAddEntry_(body) {
  const park = body.park === 'minzontaung' ? 'minzontaung' : 'popa';
  const kind = body.kind === 'allocation' ? 'allocation' : 'expense';
  const sheetName = SHEET_NAMES[park][kind];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return json_({ ok: false, code: 'NO_SHEET', error: 'Sheet not found: ' + sheetName });

  const cache = CacheService.getScriptCache();
  if (body.requestId) {
    const prev = cache.get('req_' + body.requestId);
    if (prev) return json_(Object.assign(JSON.parse(prev), { replayed: true }));
  }

  const signObj = ALLOC_TYPES.find(a => a.name === body.allocType);
  const sign = (kind === 'allocation' && signObj) ? signObj.sign : 1;
  const amount = Math.abs(Number(body.amount || 0)) * sign;

  const data = sh.getDataRange().getValues();
  const hIdx = findHeaderRow_(data);
  const headers = (data[hIdx] || []).map(h => String(h || '').trim().toLowerCase());
  if (!headers.length) return json_({ ok: false, code: 'BAD_HEADER', error: 'Header row not found in: ' + sheetName });

  const nextRow = sh.getLastRow() + 1;
  const rowVals = new Array(headers.length).fill('');

  const prefix = (park === 'minzontaung' ? 'MZT-' : '') + (kind === 'allocation' ? 'AL' : 'EX');
  const txnId = nextTxnId_(sh, prefix, hIdx + 1);
  const monthKey = String(body.month || (body.date ? String(body.date).slice(0, 7) : '')).slice(0, 7);
  const quarter = quarterFromMonth_(monthKey);

  const coaMap = readChartOfAccounts_();
  const accId = String(body.account || '').trim();
  const meta = resolveAccountMeta_(accId, '', '', coaMap);

  const setIf = (val, candidates) => {
    const idx = findCol_(headers, candidates);
    if (idx !== -1) rowVals[idx] = val;
  };

  setIf(txnId,                         ['txn_id', 'id']);
  setIf(FISCAL_YEAR,                   ['ဘဏ္ဍာနှစ်', 'fy']);
  setIf(monthKey ? "'" + monthKey : '',  ['month_key', 'month']); // ' keeps it as text
  setIf(quarter,                       ['quarter']);
  setIf(body.date || '',               ['txn_date', 'date', 'ရက်စွဲ']);
  setIf(accId,                         ['account_id', 'account', 'code']);
  setIf(meta.title,                    ['ခေါင်းစဉ်အမည်', 'title', 'အမည်']);
  setIf(meta.fundType,                 ['အမျိုးအစား (auto)', 'fund_type', 'အမျိုးအစား']);
  setIf(body.allocType || '',          ['alloc_type', 'type']);
  setIf(amount,                        ['amount_mmk', 'amount', 'mmk', 'ပမာဏ']);
  setIf(body.ref || '',                ['အမိန့်စာအမှတ်', 'order ref', 'ref', 'voucher', 'စာအမှတ်']);
  setIf(body.source || 'Web App v4.4', ['source_cell_audit', 'source', 'audit']);
  setIf(body.note || '',               ['မှတ်ချက်', 'note', 'desc', 'comment']);
  // Cheque No. (expenses only). The leading ' keeps it as text, so leading zeros are not lost
  if (kind === 'expense' && body.chequeNo) setIf("'" + body.chequeNo, ['cheque no', 'cheque_no', 'cheque', 'ချက်လက်မှတ်']);

  sh.getRange(nextRow, 1, 1, rowVals.length).setValues([rowVals]);
  SpreadsheetApp.flush();

  const res = {
    ok: true,
    apiVersion: API_VERSION,
    sheet: sheetName,
    row: nextRow,
    auto: { id: txnId, quarter: quarter, title: meta.title, fundType: meta.fundType },
    saved: { amount: amount }
  };

  if (body.requestId) cache.put('req_' + body.requestId, JSON.stringify(res), 3600);
  return json_(res);
}

// ---- Edit / Delete Entry ----

function handleChangeEntry_(body) {
  const names = [].concat(Object.values(SHEET_NAMES.popa), Object.values(SHEET_NAMES.minzontaung));
  const sh = names.includes(body.sheet) && SpreadsheetApp.getActiveSpreadsheet().getSheetByName(body.sheet);
  if (!sh) return json_({ ok: false, code: 'NO_SHEET', error: 'Sheet not found' });

  const coaMap = readChartOfAccounts_();
  const o = body.orig || {};
  const cur = readLedger_(body.sheet, '', '', coaMap).find(x => x.row === Number(body.row));
  if (!cur || cur.id !== o.id || cur.account !== o.account || cur.amount !== o.amount || cur.date !== o.date) {
    return json_({ ok: false, code: 'STALE', error: 'This record has changed. Refresh and try again.' });
  }

  const data = sh.getDataRange().getValues();
  const hIdx = findHeaderRow_(data);
  const headers = data[hIdx].map(h => String(h || '').trim().toLowerCase());
  const formulas = sh.getRange(cur.row, 1, 1, headers.length).getFormulas()[0];

  if (body.action === 'deleteEntry') {
    // The first data row may anchor array formulas, so it is emptied instead of removed
    if (cur.row === hIdx + 2 && formulas.some(f => f)) {
      formulas.forEach((f, i) => { if (!f) sh.getRange(cur.row, i + 1).clearContent(); });
    } else {
      sh.deleteRow(cur.row);
    }
  } else {
    const set = (val, candidates) => {
      const i = findCol_(headers, candidates);
      if (i !== -1 && !formulas[i]) sh.getRange(cur.row, i + 1).setValue(val);
    };
    const v = body.values || {};
    const isAlloc = /Alloc/.test(body.sheet);
    const type = ALLOC_TYPES.find(a => a.name === v.allocType);
    const sign = !isAlloc ? 1 : (type ? type.sign : (cur.amount < 0 ? -1 : 1));
    const amount = Math.abs(Number(v.amount)) * sign;
    if (!isFinite(amount) || !String(v.account || '').trim()) {
      return json_({ ok: false, code: 'BAD_INPUT', error: 'Account and amount are required' });
    }
    if (v.date && v.date !== cur.date) set(v.date, ['txn_date', 'date', 'ရက်စွဲ']);
    if (v.month && v.month !== cur.month) {
      set("'" + v.month, ['month_key', 'month']);
      set(quarterFromMonth_(v.month), ['quarter']);
    }
    if (v.account !== cur.account) {
      const meta = resolveAccountMeta_(v.account, '', '', coaMap);
      set(v.account, ['account_id', 'account', 'code']);
      set(meta.title, ['ခေါင်းစဉ်အမည်', 'title', 'အမည်']);
      set(meta.fundType, ['အမျိုးအစား (auto)', 'fund_type', 'အမျိုးအစား']);
    }
    if (isAlloc && v.allocType !== cur.allocType) set(v.allocType, ['alloc_type', 'type']);
    if (amount !== cur.amount) set(amount, ['amount_mmk', 'amount', 'mmk', 'ပမာဏ']);
    if (v.ref !== cur.ref) set(v.ref, ['အမိန့်စာအမှတ်', 'order ref', 'ref', 'voucher', 'စာအမှတ်']);
    if (v.note !== cur.note) set(v.note, ['မှတ်ချက်', 'note', 'desc', 'comment']);
  }
  SpreadsheetApp.flush();
  return json_({ ok: true });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---- Salary & Annual Increment (လစာတိုး-နှစ်တိုး) ----

const SALARY_BOOK_ID = '1JPXSFzPca3BhqxPANrDbnA38dNoL3yvDZfLxbMQ9VzY';
const SALARY_GID = 508670310;
// Input cells above the table (row, column counted from 0): C3, F3, I3, L3, J6, K6, L6
const SALARY_PARAMS = ['2:2', '2:5', '2:8', '2:11', '5:9', '5:10', '5:11'];

function handleSalary_(body) {
  const monthly = /^monthly/.test(body.action);
  const dl = /^dl/.test(body.action);
  const carry = dl || /^carry/.test(body.action); // both are wide tables with the same rules
  const book = SpreadsheetApp.openById(SALARY_BOOK_ID);
  const byGid = gid => book.getSheets().find(s => s.getSheetId() === gid);
  const sh = monthly ? book.getSheetByName('14_Monthly_Report_PM')
    : dl ? book.getSheetByName('15_Drawing_Limit')
    : carry ? byGid(1185092904) || book.getSheetByName('၁၂ လစာတွက်ချက်မှု') || book.getSheetByName('06_CarryOver_12M')
    : byGid(SALARY_GID);
  if (!sh) return json_({ ok: false, error: 'Sheet not found' });
  let params = monthly ? ['4:1', '4:3'] : SALARY_PARAMS; // report: B5 month, D5 view
  // Read only the table's own area, so stray content far away cannot swell the page
  const range = sh.getRange(1, 1, Math.min(sh.getLastRow(), monthly ? 90 : carry ? 510 : 310), Math.min(sh.getLastColumn(), monthly ? 11 : carry ? 90 : 17));
  let values = range.getDisplayValues();
  const formulas = range.getFormulas();
  // The table starts under the row holding both "စဉ်" and "အမည်" (frozen rows include staff, so are not used)
  // Report: the table starts at the first four-digit account code. Salary: under the "စဉ် / အမည်" row
  let head = dl ? 1 : carry ? carryHead_(values, sh) : monthly
    ? values.findIndex(r => /^\s*\d{4}/.test(r[0]))
    : values.findIndex(r => r.some(v => v.trim() === 'စဉ်') && r.some(v => v.trim() === 'အမည်')) + 1;
  if (head < 1) return json_({ ok: false, error: 'Table header row not found' });
  if (carry) {
    // Editable cells above the table: the ones that have a dropdown or other validation
    params = [];
    const above = sh.getRange(1, 1, head, values[0].length);
    const raw = above.getValues();
    above.getDataValidations().forEach((row, r) => row.forEach((rule, c) => {
      // Raw inputs: dropdowns, plus typed numbers and dates. Titles, labels and formulas stay locked.
      const typed = typeof raw[r][c] === 'number' || raw[r][c] instanceof Date;
      if (r < head - 1 && !formulas[r][c] && (rule || typed)) params.push(r + ':' + c);
    }));
  }
  // Cells filled by an array formula show no formula of their own, so lock the column below it
  formulas.forEach((row, r) => row.forEach((f, c) => {
    if (r >= head - 1 && /^=\s*(\{|ARRAYFORMULA|MAP|BYROW|FILTER|QUERY|SORT|IMPORTRANGE)/i.test(f)) {
      for (let i = r + 1; i < formulas.length; i++) if (!formulas[i][c]) formulas[i][c] = '=#ARRAY';
    }
  }));

  if (dl) {
    // Dropdown cells anywhere on the DL & LC sheet
    params = [];
    sh.getRange(1, 1, values.length, values[0].length).getDataValidations().forEach((row, r) => row.forEach((rule, c) => {
      if (rule && !formulas[r][c]) params.push(r + ':' + c);
    }));
  }
  if (/Save$/.test(body.action)) {
    const changes = body.changes || [];
    // Check every cell first, so a problem never leaves a half-saved sheet
    for (const c of changes) {
      if (!values[c.r] || (c.r < head && params.indexOf(c.r + ':' + c.c) < 0) || c.c < 0 || c.c >= values[0].length) return json_({ ok: false, error: 'Invalid cell' });
      if (formulas[c.r][c.c]) return json_({ ok: false, error: 'Formula cells cannot be changed' });
      if (values[c.r][c.c] !== c.old) return json_({ ok: false, error: 'The sheet changed since you loaded it. Reload, then edit again.' });
    }
    const zone = sh.getParent().getSpreadsheetTimeZone();
    changes.forEach(c => {
      const cell = sh.getRange(c.r + 1, c.c + 1);
      const month = /^(\d{4})-(\d{2})$/.exec(String(c.val).trim());
      if (!month) cell.setValue(salaryValue_(c.val, c.old, zone));
      // A month such as 2026-12 keeps the cell's own type (text or date)
      else cell.setValue(cell.getValue() instanceof Date ? new Date(Number(month[1]), Number(month[2]) - 1, 1) : "'" + month[0]);
    });
    SpreadsheetApp.flush();
    values = range.getDisplayValues();
  }

  const merges = range.getMergedRanges().map(m => [m.getRow() - 1, m.getColumn() - 1, m.getNumRows(), m.getNumColumns()]);
  return json_({ ok: true, name: sh.getName(), head: head, params: params, options: dropdowns_(sh, params),
    numbers: numbers_(range), values: values, formulas: formulas, merges: merges });
}

// Unrounded numbers, so the web pages can show 0, 1 or 2 decimals correctly
function numbers_(range) {
  return range.getValues().map(row => row.map(v => typeof v === 'number' ? v : null));
}

function salaryValue_(val, old, zone) {
  const text = String(val).trim();
  // Read dates as day/month/year, as the sheet displays them
  const date = text.replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d));
  if (/^\d{1,2}[\/-]\d{1,2}[\/-]\d{4}$/.test(date)) return Utilities.parseDate(date.replace(/-/g, '/'), zone, 'd/M/yyyy');
  if (/^\d+\/\d+$/.test(text)) return "'" + text; // letter numbers must not turn into dates
  if (/^[=+]/.test(text)) return "'" + text; // typed text must never become a formula
  if (/[၀-၉]/.test(old)) return text;        // keep Burmese numerals where the sheet uses them
  const n = text.replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d)).replace(/,/g, '');
  return /^-?(0|[1-9]\d*)(\.\d+)?$/.test(n) ? Number(n) : text;
}

// Carry-over tab: the heading row holds "စဉ်" or an Account_ID label; otherwise use the frozen rows
function carryHead_(values, sh) {
  const i = values.findIndex(r => r.some(v => /^(စဉ်|Account_ID|ငွေစာရင်းခေါင်းစဉ်)$/i.test(v.trim())));
  if (i > -1) return i + 1;
  const code = values.findIndex(r => /^\s*\d{4}/.test(r[0]));
  return code > 0 ? code : Math.min(sh.getFrozenRows() || 1, 10);
}

// Dropdown choices of the input cells
function dropdowns_(sh, params) {
  const out = {};
  params.forEach(key => {
    const p = key.split(':').map(Number);
    const rule = sh.getRange(p[0] + 1, p[1] + 1).getDataValidation();
    if (!rule) return;
    const type = rule.getCriteriaType(), args = rule.getCriteriaValues();
    if (type === SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) out[key] = args[0];
    if (type === SpreadsheetApp.DataValidationCriteria.VALUE_IN_RANGE) out[key] = args[0].getDisplayValues().flat().filter(String);
  });
  return out;
}

// ---- Form-ဌစ-၁၀ (GID 1354823056), columns A to I ----

const FORM10_GID = 1354823056;
const FORM10_MONTHS = ['ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ', 'ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်'];

// The form is looked for in the bound spreadsheet first, then in the salary/report spreadsheet
function form10Sheet_() {
  const find = book => book.getSheets().find(s => s.getSheetId() === FORM10_GID);
  return find(SpreadsheetApp.getActiveSpreadsheet()) || find(SpreadsheetApp.openById(SALARY_BOOK_ID));
}

function handleForm10_(body) {
  const sh = form10Sheet_();
  if (!sh) return json_({ ok: false, error: 'Form-ဌစ-၁၀ sheet not found' });
  const range = sh.getRange(1, 1, Math.min(sh.getLastRow(), 400), Math.min(sh.getLastColumn(), 9));
  let values = range.getDisplayValues();
  const formulas = range.getFormulas();

  if (body.action === 'form10Save') {
    const changes = body.changes || [];
    for (const c of changes) {
      if (!values[c.r] || c.c < 0 || c.c >= values[0].length) return json_({ ok: false, error: 'Invalid cell' });
      if (formulas[c.r][c.c]) return json_({ ok: false, error: 'Formula cells cannot be changed' });
      if (values[c.r][c.c] !== c.old) return json_({ ok: false, error: 'The sheet changed since you loaded it. Reload, then edit again.' });
    }
    const zone = sh.getParent().getSpreadsheetTimeZone();
    changes.forEach(c => sh.getRange(c.r + 1, c.c + 1).setValue(salaryValue_(c.val, c.old, zone)));
    SpreadsheetApp.flush();
    values = range.getDisplayValues();
  }

  // The header ends at the ကျပ် / ပြား row
  const unit = values.findIndex(row => row.some(v => v.indexOf('ကျပ်') >= 0 && v.indexOf('ပြား') >= 0));
  if (unit < 0) return json_({ ok: false, error: 'Header row with ကျပ် / ပြား not found' });
  const head = unit + 1;
  const found = values.findIndex(row => row.join('').indexOf('ငွေစာရင်းခေါင်းစဉ်') >= 0);
  const top = found < 0 ? unit : found; // first row of the column headings
  const merges = range.getMergedRanges().map(m => [m.getRow() - 1, m.getColumn() - 1, m.getNumRows(), m.getNumColumns()]);

  // One label per column, built from all heading rows (merged cells included)
  const grid = values.slice(0, head).map(row => row.slice());
  merges.forEach(m => {
    const r = m[0], c = m[1];
    for (let i = r; i < Math.min(r + m[2], head); i++)
      for (let j = c; j < c + m[3]; j++) grid[i][j] = values[r][c];
  });
  const labels = values[0].map((_, c) =>
    [...new Set(grid.slice(top, unit).map(row => row[c].trim()).filter(Boolean))].join(' '));

  // Dropdown cells, plus the month title cell (such as ၂၀၂၆ ခုနှစ်၊ ဧပြီလ)
  const params = [], dropdownCells = [];
  range.getDataValidations().forEach((row, r) => row.forEach((rule, c) => {
    if (rule && !formulas[r][c]) dropdownCells.push(r + ':' + c);
  }));
  const options = dropdowns_(sh, dropdownCells);
  Object.keys(options).forEach(k => { if (Number(k.split(':')[0]) < head) params.push(k); });

  const raw = range.getValues();
  for (let r = 0; r < top; r++) {
    for (let c = 0; c < values[0].length; c++) {
      const m = /^(.*?)([0-9၀-၉]{4})(\s*ခုနှစ်\S*\s*).+လ\s*$/.exec(values[r][c]);
      const k = r + ':' + c;
      if (!m || formulas[r][c] || raw[r][c] instanceof Date || options[k]) continue;
      const year = Number(m[2].replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d)));
      const month = FORM10_MONTHS.findIndex(x => values[r][c].indexOf(x + 'လ') >= 0);
      const start = month >= 9 ? year - 1 : year; // Jan–Mar belong to the year that began last April
      const digits = n => /[၀-၉]/.test(m[2]) ? String(n).replace(/[0-9]/g, d => '၀၁၂၃၄၅၆၇၈၉'[d]) : String(n);
      options[k] = FORM10_MONTHS.map((name, i) => m[1] + digits(i < 9 ? start : start + 1) + m[3] + name + 'လ');
      params.push(k);
    }
  }

  return json_({ ok: true, name: sh.getName(), head: head, titleRows: top, labels: labels, params: params, options: options,
    numbers: numbers_(range), values: values, formulas: formulas, merges: merges });
}

// ---- Form-ဌစ-၆ (GID 1868423200): cash count for each month ----

const FORM6_GID = 1868423200;
const FORM6_DATA = 'Form6_Data'; // created automatically, one row for each month
const FORM6_KEYS = ['n1000', 'n500', 'n200', 'n100', 'n90', 'n50', 'n45', 'n20', 'n10', 'n5', 'n1', 'd0', 'd1', 'd2'];

function handleForm6_(body) {
  const month = String(body.month || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return json_({ ok: false, error: 'Invalid month' });
  const find = book => book.getSheets().find(s => s.getSheetId() === FORM6_GID);
  const active = SpreadsheetApp.getActiveSpreadsheet();
  const form = find(active) || find(SpreadsheetApp.openById(SALARY_BOOK_ID));
  if (!form) return json_({ ok: false, error: 'Form-ဌစ-၆ sheet not found' });
  const book = form.getParent();
  let store = book.getSheetByName(FORM6_DATA);
  if (!store) {
    store = book.insertSheet(FORM6_DATA);
    store.getRange('A:P').setNumberFormat('@'); // keep months and numbers as typed
    store.appendRow(['month'].concat(FORM6_KEYS, ['updated']));
  }
  const rows = store.getDataRange().getDisplayValues();
  let index = rows.findIndex(r => r[0] === month);
  let row = index < 0 ? null : rows[index];
  let stamp = row ? row[FORM6_KEYS.length + 1] : '';

  if (body.action === 'form6Save') {
    if (String(body.stamp || '') !== stamp) return json_({ ok: false, error: 'This month was changed by someone else. Reload, then edit again.' });
    const values = body.values || {};
    const clean = FORM6_KEYS.map(k => {
      const v = String(values[k] == null ? '' : values[k]).trim();
      if (v && !/^\d{1,12}(\.\d{0,2})?$/.test(v)) throw new Error('Invalid number: ' + v);
      return v;
    });
    stamp = new Date().toISOString();
    row = [month].concat(clean, [stamp]);
    if (index < 0) index = rows.length;
    store.getRange(index + 1, 1, 1, row.length).setNumberFormat('@').setValues([row]);
    form6Dates_(form, month);
    SpreadsheetApp.flush();
  }

  const saved = {};
  FORM6_KEYS.forEach((k, i) => { saved[k] = row ? row[i + 1] : ''; });
  return json_({ ok: true, month: month, saved: saved, stamp: stamp });
}

// Puts the chosen month (and its last day) into the dates typed on the Form-ဌစ-၆ sheet. Formulas are left alone.
function form6Dates_(sh, month) {
  const parts = month.split('-').map(Number);
  const name = FORM10_MONTHS[(parts[1] + 8) % 12];
  const mm = n => String(n).replace(/\d/g, d => '၀၁၂၃၄၅၆၇၈၉'[d]);
  const last = new Date(parts[0], parts[1], 0).getDate();
  const date = new RegExp('[0-9၀-၉]{4}\\s*ခုနှစ်\\s*[၊,]?\\s*(?:' + FORM10_MONTHS.join('|') + ')လ(\\s*[၊,]?\\s*[0-9၀-၉]{1,2}(?=\\s*ရက်))?', 'g');
  const range = sh.getDataRange();
  const values = range.getValues();
  const formulas = range.getFormulas();
  values.forEach((r, i) => r.forEach((v, j) => {
    if (typeof v !== 'string' || formulas[i][j]) return;
    const next = v.replace(date, (all, day) => mm(parts[0]) + ' ခုနှစ်၊ ' + name + 'လ' + (day ? '၊ ' + mm(last) : ''));
    if (next !== v) sh.getRange(i + 1, j + 1).setValue(next);
  }));
}
