import type { Language } from '../types';

export interface DeveloperTranslations {
  consoleRole: string;
  readOnlyScope: string;
  signOut: string;
  signInTitle: string;
  signInButton: string;
  signingIn: string;
  emailLabel: string;
  passwordLabel: string;
  liveModeBadge: string;
  offlineModeBadge: string;
  nav: {
    diagnostics: string;
    accounts: string;
    gateways: string;
    audit: string;
    workbench: string;
    services: string;
    backups: string;
    config: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    refresh: string;
    apiStatus: string;
    seatLockCron: string;
    activeGateways: string;
    activeSeatLocks: string;
    roleDistributionTitle: string;
    runtimeTitle: string;
    latencyTableTitle: string;
    routeGroup: string;
    requests: string;
    errors: string;
    avgLatency: string;
    maxLatency: string;
    lastStatus: string;
    topAccountsTitle: string;
    runSweepQuick: string;
  };
  gateways: {
    title: string;
    subtitle: string;
    refresh: string;
    simulateTimeout: string;
    resetProbe: string;
    modeLabel: string;
    latencyLabel: string;
    checkedLabel: string;
  };
  accounts: {
    title: string;
    subtitle: string;
    provisionBtn: string;
    searchPlaceholder: string;
    modalTitle: string;
    cancel: string;
    createBtn: string;
    name: string;
    email: string;
    phone: string;
    password: string;
    role: string;
    region: string;
    status: string;
    action: string;
    activate: string;
    suspend: string;
    unlock: string;
    rbacTitle: string;
  };
  audit: {
    title: string;
    subtitle: string;
    filterAction: string;
    filterRole: string;
    filterEntity: string;
    allRoles: string;
    applyFilters: string;
    exportCsv: string;
    exportJson: string;
    loadMore: string;
    inspect: string;
    drawerTitle: string;
    close: string;
    noEvents: string;
  };
  workbench: {
    title: string;
    subtitle: string;
    sweepCardTitle: string;
    sweepButton: string;
    ussdTitle: string;
    ussdSend: string;
    ussdReset: string;
    smsTitle: string;
    smsRefresh: string;
    webhookTitle: string;
    webhookVerifyBtn: string;
  };
  config: {
    title: string;
    subtitle: string;
    saveBtn: string;
    saving: string;
    savedBanner: string;
    lockTtl: string;
    sweepInterval: string;
    maxAttempts: string;
    lockoutMinutes: string;
    ussdCode: string;
    maintenanceMode: string;
    readOnlyNote: string;
  };
}

export const TRANSLATIONS: Record<Language, DeveloperTranslations> = {
  EN: {
    consoleRole: 'Developer Console',
    readOnlyScope: 'System Diagnostics (Read-Only Operational Data)',
    signOut: 'Sign out',
    signInTitle: 'Developer Sign In',
    signInButton: 'Sign In',
    signingIn: 'Signing in...',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    liveModeBadge: 'Live Backend',
    offlineModeBadge: 'Preview Fallback',
    nav: {
      diagnostics: 'Diagnostics Overview',
      accounts: 'Federal & Regional Accounts',
      gateways: 'Gateway Adapters',
      audit: 'Audit Stream (RO)',
      workbench: 'Dev Workbench',
      services: 'Service Control',
      backups: 'Backup & Restore',
      config: 'System Config',
    },
    dashboard: {
      title: 'System Diagnostics',
      subtitle: 'Read-only endpoint health, runtime telemetry, 7-role distribution & adapters',
      refresh: 'Refresh Metrics',
      apiStatus: 'Service Status',
      seatLockCron: 'Seat-Lock Cron',
      activeGateways: 'Healthy Gateways',
      activeSeatLocks: 'Active Seat Locks',
      roleDistributionTitle: '7-Role Account Distribution',
      runtimeTitle: 'Runtime & Database Telemetry',
      latencyTableTitle: 'API Endpoint Latency',
      routeGroup: 'Route Group',
      requests: 'Requests',
      errors: 'Errors',
      avgLatency: 'Avg (ms)',
      maxLatency: 'Max (ms)',
      lastStatus: 'Last HTTP',
      topAccountsTitle: 'Top Provisioned Accounts',
      runSweepQuick: 'Run Seat-Lock Sweep',
    },
    gateways: {
      title: 'External Gateway Adapters',
      subtitle: 'Mobile Money (Telebirr / CBE Birr), USSD (*842#) & PostgreSQL health',
      refresh: 'Probe Gateways',
      simulateTimeout: 'Simulate Timeout',
      resetProbe: 'Normal Probe',
      modeLabel: 'Mode',
      latencyLabel: 'Latency',
      checkedLabel: 'Last Checked',
    },
    accounts: {
      title: 'Federal & Regional Manager Accounts',
      subtitle: 'Provision Ministry and Regional managers, toggle status, and clear lockouts',
      provisionBtn: '+ Provision Account',
      searchPlaceholder: 'Search by name, email, phone, or scope...',
      modalTitle: 'Provision Top-Tier Account',
      cancel: 'Cancel',
      createBtn: 'Provision Account',
      name: 'Full Name',
      email: 'Email',
      phone: 'Phone (+251...)',
      password: 'Initial Password',
      role: 'Role',
      region: 'Jurisdiction / Region',
      status: 'Status',
      action: 'Action',
      activate: 'Activate',
      suspend: 'Suspend',
      unlock: 'Unlock',
      rbacTitle: '7-Role RBAC Guard Summary',
    },
    audit: {
      title: 'Audit Stream (Read-Only)',
      subtitle: 'Append-only operational log inspection with cursor pagination & exports',
      filterAction: 'Action contains...',
      filterRole: 'Actor Role',
      filterEntity: 'Entity type...',
      allRoles: 'All Roles',
      applyFilters: 'Apply Filters',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      loadMore: 'Load Older Events',
      inspect: 'Inspect Diff',
      drawerTitle: 'Audit Event Details',
      close: 'Close',
      noEvents: 'No audit events match the active filters.',
    },
    workbench: {
      title: 'Developer Operations Workbench',
      subtitle: 'Run background jobs, simulate *842# USSD flows, inspect SMS & test HMAC webhooks',
      sweepCardTitle: 'Seat-Lock Expiry Job Runner',
      sweepButton: 'Run Sweep Now',
      ussdTitle: '*842# Interactive USSD Simulator',
      ussdSend: 'Send Input',
      ussdReset: 'New Session',
      smsTitle: 'Simulated SMS Outbox (EN / AM / AO)',
      smsRefresh: 'Refresh Outbox',
      webhookTitle: 'Mobile Money HMAC-SHA256 Verifier',
      webhookVerifyBtn: 'Compute & Verify Signature',
    },
    config: {
      title: 'System Configuration',
      subtitle: 'Runtime parameters & safety thresholds (audited changes)',
      saveBtn: 'Save Configuration',
      saving: 'Saving...',
      savedBanner: 'Configuration updated and recorded in immutable AuditLog.',
      lockTtl: 'Seat Lock Hold TTL (minutes)',
      sweepInterval: 'Lock Expiry Sweep Interval (seconds)',
      maxAttempts: 'Login Lockout Threshold (attempts)',
      lockoutMinutes: 'Lockout Window (minutes)',
      ussdCode: 'USSD Shortcode',
      maintenanceMode: 'Maintenance Mode (read-only banner)',
      readOnlyNote: 'Operational trip, fare, and payment records remain strictly read-only for Developer accounts.',
    },
  },
  AM: {
    consoleRole: 'የገንቢ ኮንሶል',
    readOnlyScope: 'የስርዓት ምርመራ (ንባብ-ብቻ)',
    signOut: 'ውጣ',
    signInTitle: 'የገንቢ መግቢያ',
    signInButton: 'ግባ',
    signingIn: 'በመግባት ላይ...',
    emailLabel: 'ኢሜይል',
    passwordLabel: 'የይለፍ ቃል',
    liveModeBadge: 'ቀጥታ ሰርቨር',
    offlineModeBadge: 'ቅድመ-እይታ ሁነታ',
    nav: {
      diagnostics: 'የምርመራ ማጠቃለያ',
      accounts: 'የፌዴራል እና ክልል መለያዎች',
      gateways: 'የጌትዌይ አዳፕተሮች',
      audit: 'የኦዲት መዝገብ (RO)',
      workbench: 'የገንቢ መገልገያዎች',
      services: 'የአገልግሎት ቁጥጥር',
      backups: 'ምትኬ እና መመለሻ',
      config: 'የስርዓት ቅንብር',
    },
    dashboard: {
      title: 'የስርዓት ምርመራ',
      subtitle: 'የኤፒአይ ጤና፣ የስርዓት ቴሌሜትሪ፣ የ7-ሚና መለያዎች እና አዳፕተሮች',
      refresh: 'መረጃ አድስ',
      apiStatus: 'የአገልግሎት ሁኔታ',
      seatLockCron: 'የመቀመጫ መቆለፊያ ክሮን',
      activeGateways: 'ጤናማ ጌትዌዮች',
      activeSeatLocks: 'ንቁ መቀመጫ መቆለፊያዎች',
      roleDistributionTitle: 'የ7-ሚና መለያ ስርጭት',
      runtimeTitle: 'የስርዓት እና ዳታቤዝ ቴሌሜትሪ',
      latencyTableTitle: 'የኤፒአይ ምላሽ ፍጥነት',
      routeGroup: 'የመስመር ቡድን',
      requests: 'ጥያቄዎች',
      errors: 'ስህተቶች',
      avgLatency: 'አማካይ (ms)',
      maxLatency: 'ከፍተኛ (ms)',
      lastStatus: 'HTTP ሁኔታ',
      topAccountsTitle: 'ዋና ዋና መለያዎች',
      runSweepQuick: 'የመቀመጫ ጽዳት አስኪድ',
    },
    gateways: {
      title: 'ውጫዊ ጌትዌይ አዳፕተሮች',
      subtitle: 'ቴሌብር፣ ሲቢኢ ብር፣ USSD (*842#) እና PostgreSQL ጤና',
      refresh: 'ጌትዌዮችን ፈትሽ',
      simulateTimeout: 'ጊዜ ማለፍን አስመስል',
      resetProbe: 'መደበኛ ፍተሻ',
      modeLabel: 'ሁነታ',
      latencyLabel: 'ፍጥነት',
      checkedLabel: 'የተፈተሸበት',
    },
    accounts: {
      title: 'የፌዴራል እና ክልል ኃላፊ መለያዎች',
      subtitle: 'የሚኒስቴር እና የክልል መለያዎችን ይፍጠሩ፣ ሁኔታ ይቀይሩ እና እገዳ ይክፈቱ',
      provisionBtn: '+ መለያ ፍጠር',
      searchPlaceholder: 'በስም፣ ኢሜይል፣ ስልክ ወይም ክልል ፈልግ...',
      modalTitle: 'አዲስ ከፍተኛ መለያ ፍጠር',
      cancel: 'ሰርዝ',
      createBtn: 'መለያ ፍጠር',
      name: 'ሙሉ ስም',
      email: 'ኢሜይል',
      phone: 'ስልክ (+251...)',
      password: 'የይለፍ ቃል',
      role: 'ሚና',
      region: 'ክልል / ወሰን',
      status: 'ሁኔታ',
      action: 'እርምጃ',
      activate: 'አንቃ',
      suspend: 'አግድ',
      unlock: 'ክፈት',
      rbacTitle: 'የ7-ሚና RBAC ፍቃድ ማጠቃለያ',
    },
    audit: {
      title: 'የኦዲት መዝገብ (ንባብ-ብቻ)',
      subtitle: 'የማይሻር የእንቅስቃሴ መዝገብ ፍተሻ እና ወደ ውጭ መላክ',
      filterAction: 'ድርጊት ፈልግ...',
      filterRole: 'የተጠቃሚ ሚና',
      filterEntity: 'የመዝገብ አይነት...',
      allRoles: 'ሁሉም ሚናዎች',
      applyFilters: 'አጣራ',
      exportCsv: 'CSV አውርድ',
      exportJson: 'JSON አውርድ',
      loadMore: 'ቀደም ያሉ መዝገቦችን ጫን',
      inspect: 'ዝርዝር እይ',
      drawerTitle: 'የኦዲት መዝገብ ዝርዝር',
      close: 'ዝጋ',
      noEvents: 'ከማጣሪያው ጋር የሚዛመድ መዝገብ የለም።',
    },
    workbench: {
      title: 'የገንቢ የስራ መድረክ',
      subtitle: 'ክሮን ስራዎችን ያስኪዱ፣ *842# USSD ይሞክሩ፣ SMS ይመልከቱ እና Webhook HMAC ያረጋግጡ',
      sweepCardTitle: 'የመቀመጫ መቆለፊያ ማጽጃ',
      sweepButton: 'አሁን አጽዳ',
      ussdTitle: '*842# የUSSD መሞከሪያ',
      ussdSend: 'ላክ',
      ussdReset: 'አዲስ ክፍለ ጊዜ',
      smsTitle: 'የተላኩ የSMS መልእክቶች (EN / AM / AO)',
      smsRefresh: 'አድስ',
      webhookTitle: 'የሞባይል ገንዘብ HMAC-SHA256 ማረጋገጫ',
      webhookVerifyBtn: 'ፊርማ አረጋግጥ',
    },
    config: {
      title: 'የስርዓት ቅንብር',
      subtitle: 'የስርዓት ገደቦች እና ባህሪያት (በኦዲት የተመዘገቡ)',
      saveBtn: 'ቅንብር አስቀምጥ',
      saving: 'በማስቀመጥ ላይ...',
      savedBanner: 'ቅንብሩ ተዘምኗል እና በኦዲት መዝገብ ተመዝግቧል።',
      lockTtl: 'የመቀመጫ መቆለፊያ ጊዜ (ደቂቃ)',
      sweepInterval: 'የማጽጃ ክፍተት (ሰከንድ)',
      maxAttempts: 'የመግቢያ ሙከራ ገደብ',
      lockoutMinutes: 'የእገዳ ጊዜ (ደቂቃ)',
      ussdCode: 'የUSSD ኮድ',
      maintenanceMode: 'የጥገና ሁነታ',
      readOnlyNote: 'የጉዞ፣ የታሪፍ እና የክፍያ መረጃዎች ለገንቢ መለያ ንባብ-ብቻ ናቸው።',
    },
  },
  AO: {
    consoleRole: 'Konsoolii Developer',
    readOnlyScope: 'Qorannoo Sirnaa (Dubbisuu Qofa)',
    signOut: 'Ba’i',
    signInTitle: 'Seensa Developer',
    signInButton: 'Seeni',
    signingIn: 'Seenaa jira...',
    emailLabel: 'Imeelii',
    passwordLabel: 'Jecha Iccitii',
    liveModeBadge: 'Backend Kallattii',
    offlineModeBadge: 'Haala Dura-ilaalchaa',
    nav: {
      diagnostics: 'Cuunfaa Qorannoo',
      accounts: 'Herrega Federaalaa & Naannoo',
      gateways: 'Adaptoota Gateway',
      audit: 'Galmee Audit (RO)',
      workbench: 'Meeshaalee Developer',
      services: 'To’annoo Tajaajilaa',
      backups: 'Kuusaa Deebii & Bakka Bu’iinsa',
      config: 'Qindaa’ina Sirnaa',
    },
    dashboard: {
      title: 'Qorannoo Sirnaa',
      subtitle: 'Fayyummaa API, telemeetirii sirnaa, raabsa gahee 7 fi adaptootaa',
      refresh: 'Haaromsuu',
      apiStatus: 'Haala Tajaajilaa',
      seatLockCron: 'Cron Cufa Teessoo',
      activeGateways: 'Gateway Fayyaa',
      activeSeatLocks: 'Teessoo Cufaman',
      roleDistributionTitle: 'Raabsa Herrega Gahee 7',
      runtimeTitle: 'Telemeetirii Runtime & Kuusdeetaa',
      latencyTableTitle: 'Saffisa Deebii API',
      routeGroup: 'Garee Daandii',
      requests: 'Gaaffilee',
      errors: 'Dogoggora',
      avgLatency: 'Giddugaleessa (ms)',
      maxLatency: 'Olaanaa (ms)',
      lastStatus: 'HTTP Dhumaa',
      topAccountsTitle: 'Herregota Ijoo',
      runSweepQuick: 'Qulqulleessaa Teessoo Raawwadhu',
    },
    gateways: {
      title: 'Adaptoota Gateway Alaa',
      subtitle: 'Fayyummaa Telebirr, CBE Birr, USSD (*842#) fi PostgreSQL',
      refresh: 'Qoradhu',
      simulateTimeout: 'Yeroo Darbuu Yaali',
      resetProbe: 'Qorannoo Idilee',
      modeLabel: 'Haala',
      latencyLabel: 'Saffisa',
      checkedLabel: 'Yeroo Qoratame',
    },
    accounts: {
      title: 'Herrega Hogganaa Federaalaa & Naannoo',
      subtitle: 'Herrega uumi, haala jijjiiri, akkasumas cufa seensaa bani',
      provisionBtn: '+ Herrega Uumi',
      searchPlaceholder: 'Maqaa, imeelii, bilbila ykn naannoon barbaadi...',
      modalTitle: 'Herrega Olaanaa Haaraa Uumi',
      cancel: 'Haqi',
      createBtn: 'Herrega Uumi',
      name: 'Maqaa Guutuu',
      email: 'Imeelii',
      phone: 'Bilbila (+251...)',
      password: 'Jecha Iccitii',
      role: 'Gahee',
      region: 'Naannoo',
      status: 'Haala',
      action: 'Gochoota',
      activate: 'Kakaasi',
      suspend: 'Dhorki',
      unlock: 'Bani',
      rbacTitle: 'Cuunfaa Eeyyama RBAC Gahee 7',
    },
    audit: {
      title: 'Galmee Audit (Dubbisuu Qofa)',
      subtitle: 'To’annoo galmee sochii hin jijjiiramne fi ergii CSV/JSON',
      filterAction: 'Gochoota barbaadi...',
      filterRole: 'Gahee Raawwataa',
      filterEntity: 'Gosa galmee...',
      allRoles: 'Gahee Hunda',
      applyFilters: 'Calaqqisiisi',
      exportCsv: 'CSV Buusi',
      exportJson: 'JSON Buusi',
      loadMore: 'Kan duraa fe’i',
      inspect: 'Bal’ina Ilaali',
      drawerTitle: 'Bal’ina Taatee Audit',
      close: 'Cufi',
      noEvents: 'Taateen audit ulaagaa kana guutu hin jiru.',
    },
    workbench: {
      title: 'Meeshaalee Hojii Developer',
      subtitle: 'Hojii duubaa raawwadhu, USSD *842# yaali, SMS ilaali & Webhook HMAC mirkaneessi',
      sweepCardTitle: 'Qulqulleessaa Yeroo Cufa Teessoo',
      sweepButton: 'Amma Qulqulleessi',
      ussdTitle: 'Yaalii USSD *842#',
      ussdSend: 'Ergi',
      ussdReset: 'Haaraa Jalqabi',
      smsTitle: 'Ergaa SMS Fakkeessaa (EN / AM / AO)',
      smsRefresh: 'Haaromsuu',
      webhookTitle: 'Mirkaneessaa HMAC-SHA256 Webhook',
      webhookVerifyBtn: 'Mallattoo Mirkaneessi',
    },
    config: {
      title: 'Qindaa’ina Sirnaa',
      subtitle: 'Safartuu yeroo fi daangaa nageenyaa (galmee audit waliin)',
      saveBtn: 'Qindaa’ina Olkaa’i',
      saving: 'Olkaa’aa jira...',
      savedBanner: 'Qindaa’inni haaromfameera; AuditLog keessatti galmaa’eera.',
      lockTtl: 'Yeroo Cufa Teessoo (daqiiqaa)',
      sweepInterval: 'Gidduu Qulqulleessaa (sekondii)',
      maxAttempts: 'Daangaa Yaalii Seensaa',
      lockoutMinutes: 'Yeroo Dhorkaa (daqiiqaa)',
      ussdCode: 'Koodii USSD',
      maintenanceMode: 'Haala Suphaa',
      readOnlyNote: 'Daataan imalaa, kaffaltii fi gatii herrega Developer tiif dubbisuu qofa.',
    },
  },
};
