import type { Language } from '../types';

export interface DeveloperTranslations {
  consoleRole: string;
  readOnlyScope: string;
  signOut: string;
  signInTitle: string;
  signInButton: string;
  signingIn: string;
  previewDemoBtn: string;
  emailLabel: string;
  passwordLabel: string;
  liveModeBadge: string;
  offlineModeBadge: string;
  roleLabel: string;
  shortcutsHint: string;
  nav: {
    observability: string;
    developerTools: string;
    diagnostics: string;
    logs: string;
    services: string;
    profile: string;
    terminal: string;
    accounts: string;
    gateways: string;
    audit: string;
    workbench: string;
    config: string;
    cliDrawer: string;
    readOnlyFlag: string;
  };
  topbar: {
    searchPlaceholder: string;
    cliButton: string;
    themeLight: string;
    themeDark: string;
    menuLabel: string;
  };
  palette: {
    placeholder: string;
    noMatches: string;
    navigateGroup: string;
    actionsGroup: string;
    preferencesGroup: string;
    toggleCli: string;
    switchToLight: string;
    switchToDark: string;
    langEn: string;
    langAm: string;
    langAo: string;
    signOutAction: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    refresh: string;
    refreshing: string;
    openLogs: string;
    openTerminal: string;
    apiStatus: string;
    activeUsers: string;
    activeDrivers: string;
    avgResponse: string;
    seatLockCron: string;
    activeGateways: string;
    activeSeatLocks: string;
    passengersShort: string;
    driversShort: string;
    staffShort: string;
    nidShare: string;
    healthyLabel: string;
    degradedLabel: string;
    reqLabel: string;
    errLabel: string;
    roleDistributionTitle: string;
    totalLabel: string;
    runtimeTitle: string;
    heapMemory: string;
    nodeRuntime: string;
    processRss: string;
    seatLockTtl: string;
    lockedLabel: string;
    uptime: string;
    latencyTableTitle: string;
    routeGroup: string;
    requests: string;
    errors: string;
    avgLatency: string;
    profileCol: string;
    maxLatency: string;
    lastStatus: string;
    topAccountsTitle: string;
    runSweepQuick: string;
  };
  logsPage: {
    title: string;
    subtitle: string;
    refresh: string;
    syncing: string;
    filterAll: string;
    filterBackend: string;
    filterWeb: string;
    filterMobile: string;
    filterGateway: string;
    stoppedBadge: string;
    stopBtn: string;
    startBtn: string;
    viewLogsBtn: string;
    lineSingular: string;
    linePlural: string;
    overlayCopy: string;
    overlayCopied: string;
    overlayDownload: string;
    overlayClose: string;
    overlaySearchPlaceholder: string;
    overlayEmpty: string;
  };
  terminal: {
    title: string;
    subtitle: string;
    dockLabel: string;
    targetsTitle: string;
    targetsSubtitle: string;
    welcomeLine: string;
    hintLine: string;
    inputPlaceholder: string;
    runningPlaceholder: string;
    copyBtn: string;
    copiedBtn: string;
    clearBtn: string;
    expandBtn: string;
    compactBtn: string;
    stopBtn: string;
    startBtn: string;
    explorerTitle: string;
    servicesHeading: string;
    allLevel: string;
    pauseBtn: string;
    resumeBtn: string;
    refreshBtn: string;
    liveBadge: string;
    pausedBadge: string;
    stoppedBadge: string;
    runningBadge: string;
    reqShort: string;
    linesWord: string;
    emptyLines: string;
    stopShortcutTitle: string;
    startTitle: string;
  };
  gateways: {
    title: string;
    subtitle: string;
    refresh: string;
    simulateTimeout: string;
    resetProbe: string;
    timeoutBanner: string;
    modeLabel: string;
    languagesLabel: string;
    hmacLabel: string;
    configured: string;
    missing: string;
    healthy: string;
    degraded: string;
    liveMode: string;
    simulatedMode: string;
    allSmoothTitle: string;
    allSmoothSubtitle: string;
    degradedSmoothTitle: string;
    degradedSmoothSubtitle: string;
    latencyLabel: string;
    checkedLabel: string;
    requestsLabel: string;
    succeededLabel: string;
    failedLabel: string;
    successRateLabel: string;
    trafficTitle: string;
    gatewayCol: string;
    statusCol: string;
    ofWord: string;
    runningLiveLabel: string;
    failedRequestsLabel: string;
    slowestHintPrefix: string;
    atWord: string;
    degradedAdaptersHint: string;
    requestsSuffix: string;
    mobileMoneyFailHint: string;
    otherSimulatedPrefix: string;
    otherSimulatedSuffix: string;
    allLiveHint: string;
    requestsPerHourPrefix: string;
    hourLabel: string;
    adaptersListTitle: string;
    failureTrendTitle: string;
    outcomeSplitTitle: string;
    peakLabel: string;
    names: Record<string, string>;
  };
  accounts: {
    title: string;
    subtitle: string;
    provisionBtn: string;
    searchLabel: string;
    searchPlaceholder: string;
    allTopTier: string;
    directoryCaption: string;
    modalTitle: string;
    cancel: string;
    createBtn: string;
    name: string;
    email: string;
    phone: string;
    password: string;
    role: string;
    region: string;
    preferredLang: string;
    status: string;
    action: string;
    active: string;
    suspended: string;
    locked: string;
    activate: string;
    suspend: string;
    unlock: string;
    rbacTitle: string;
    failsSuffix: string;
    federalManagerLabel: string;
    regionalManagerLabel: string;
    updatedActive: string;
    updatedSuspended: string;
    unlockedBanner: string;
  };
  audit: {
    title: string;
    subtitle: string;
    actionLabel: string;
    entityLabel: string;
    fromLabel: string;
    toLabel: string;
    filterAction: string;
    filterRole: string;
    filterEntity: string;
    allRoles: string;
    applyFilters: string;
    exportCsv: string;
    exportJson: string;
    tableCaption: string;
    colId: string;
    colAction: string;
    colEntity: string;
    colActorRole: string;
    colChannel: string;
    colTimestamp: string;
    colDetail: string;
    loadMore: string;
    inspect: string;
    drawerTitle: string;
    drawerId: string;
    drawerAction: string;
    drawerEntity: string;
    drawerActor: string;
    drawerChannel: string;
    drawerTimestamp: string;
    previousValue: string;
    newValue: string;
    close: string;
    noEvents: string;
    filtersTitle: string;
    liveUpdates: string;
    showingPrefix: string;
    ofWord: string;
    entriesSuffix: string;
    groupEvent: string;
    groupTime: string;
    presetAll: string;
    presetToday: string;
    preset7d: string;
    preset30d: string;
    resetBtn: string;
    activeWord: string;
    clearWord: string;
    allStatuses: string;
    searchServicesPlaceholder: string;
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
    resetBtn: string;
    unsavedBadge: string;
    savedBanner: string;
    lockTtl: string;
    sweepInterval: string;
    maxAttempts: string;
    lockoutMinutes: string;
    ussdCode: string;
    maintenanceMode: string;
    readOnlyNote: string;
    updatedLabel: string;
    secBooking: string;
    secBookingSub: string;
    secSecurity: string;
    secSecuritySub: string;
    secTelecom: string;
    secTelecomSub: string;
    secObservability: string;
    secObservabilitySub: string;
    maxHolds: string;
    webhookGrace: string;
    jwtTtl: string;
    apiRateLimit: string;
    authRateLimit: string;
    corsOrigins: string;
    addOriginBtn: string;
    corsInvalidHint: string;
    corsEmptyHint: string;
    removeOriginLabel: string;
    defaultLang: string;
    gatewayMode: string;
    smsRetries: string;
    auditRetention: string;
    logRetention: string;
    metricsInterval: string;
    slowQueryMs: string;
    maintenanceDesc: string;
    allowWalkIn: string;
    allowWalkInDesc: string;
    enforceHmac: string;
    enforceHmacDesc: string;
    verboseLogging: string;
    verboseLoggingDesc: string;
    simulatedOpt: string;
    liveOpt: string;
    extPersistHint: string;
  };
  roles: Record<string, string>;
  auditActions: Record<string, string>;
  auditEntities: Record<string, string>;
  auditChannels: Record<string, string>;
  regions: Record<string, string>;
  names: Record<string, string>;
}

export const TRANSLATIONS: Record<Language, DeveloperTranslations> = {
  EN: {
    consoleRole: 'System Admin Console',
    readOnlyScope: 'System Diagnostics & Platform Monitoring',
    signOut: 'Sign out',
    signInTitle: 'System Admin Sign In',
    signInButton: 'Sign In',
    signingIn: 'Signing in...',
    previewDemoBtn: 'Open Console Preview (Demo Data)',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    liveModeBadge: 'Live',
    offlineModeBadge: 'Preview',
    roleLabel: 'Role: System Admin',
    shortcutsHint: 'Ctrl+K after sign in',
    nav: {
      observability: 'Observability',
      developerTools: 'Administration',
      diagnostics: 'Overview',
      logs: 'Portal & Backend Logs',
      services: 'Services',
      profile: 'Profile',
      terminal: 'Terminal',
      accounts: 'Accounts',
      gateways: 'Gateways',
      audit: 'Audit Stream',
      workbench: 'Admin Workbench',
      config: 'System Config',
      cliDrawer: 'CLI Drawer',
      readOnlyFlag: 'View Only',
    },
    topbar: {
      searchPlaceholder: 'Command palette...',
      cliButton: 'CLI',
      themeLight: 'Light',
      themeDark: 'Dark',
      menuLabel: 'Toggle navigation menu',
    },
    palette: {
      placeholder: 'Type a page, action, or preference...',
      noMatches: 'No matching commands',
      navigateGroup: 'Navigate',
      actionsGroup: 'Actions',
      preferencesGroup: 'Preferences',
      toggleCli: 'Toggle Bottom CLI Terminal',
      switchToLight: 'Switch to Light Theme',
      switchToDark: 'Switch to Dark Theme',
      langEn: 'Language: English (EN)',
      langAm: 'Language: አማርኛ (AM)',
      langAo: 'Language: Afaan Oromo (AO)',
      signOutAction: 'Sign Out of System Admin Console',
    },
    dashboard: {
      title: 'System Overview',
      subtitle: 'Endpoint health, active platform counts, runtime telemetry & latency',
      refresh: 'Refresh',
      refreshing: 'Refreshing...',
      openLogs: 'Logs',
      openTerminal: 'Terminal',
      apiStatus: 'Service Status',
      activeUsers: 'Active Platform Users',
      activeDrivers: 'Active Drivers',
      avgResponse: 'Avg API Latency',
      seatLockCron: 'Seat-Lock Cron',
      activeGateways: 'Healthy Gateways',
      activeSeatLocks: 'Active Seat Locks',
      passengersShort: 'pax',
      driversShort: 'drv',
      staffShort: 'staff',
      nidShare: 'NID-verified',
      healthyLabel: 'Healthy',
      degradedLabel: 'Degraded',
      reqLabel: 'req',
      errLabel: 'err',
      roleDistributionTitle: '7-Role Account Distribution',
      totalLabel: 'Total',
      runtimeTitle: 'Runtime & Database Telemetry',
      heapMemory: 'Heap Memory',
      nodeRuntime: 'Node Runtime',
      processRss: 'Process RSS',
      seatLockTtl: 'Seat-Lock TTL',
      lockedLabel: 'locked',
      uptime: 'Uptime',
      latencyTableTitle: 'API Endpoint Latency',
      routeGroup: 'Route Group',
      requests: 'Requests',
      errors: 'Errors',
      avgLatency: 'Avg (ms)',
      profileCol: 'Profile',
      maxLatency: 'Max (ms)',
      lastStatus: 'Last HTTP',
      topAccountsTitle: 'Top Provisioned Accounts',
      runSweepQuick: 'Run Seat-Lock Sweep',
    },
    logsPage: {
      title: 'Portal & Backend Logs',
      subtitle: 'Select any SAFAR portal or the backend to inspect logs in a terminal overlay',
      refresh: 'Refresh',
      syncing: 'Syncing...',
      filterAll: 'All',
      filterBackend: 'Backend API',
      filterWeb: 'Web Portal',
      filterMobile: 'Mobile App',
      filterGateway: 'Gateway',
      stoppedBadge: 'Stopped',
      stopBtn: 'Stop',
      startBtn: 'Start',
      viewLogsBtn: 'View Logs',
      lineSingular: 'line',
      linePlural: 'lines',
      overlayCopy: 'Copy Log',
      overlayCopied: 'Copied',
      overlayDownload: 'Download .log',
      overlayClose: 'Close',
      overlaySearchPlaceholder: 'Filter logs by action, entity, or text...',
      overlayEmpty: 'No log lines match the active filter.',
    },
    terminal: {
      title: 'Developer Terminal',
      subtitle: 'Control the backend, database, and portals one by one or inspect logs',
      dockLabel: 'Bottom Developer CLI Dock',
      targetsTitle: 'One-by-One Service Targets',
      targetsSubtitle: 'Stop or start any individual service directly, or type stop <id> / start <id> above',
      welcomeLine: 'safar-cli • Service Control & Log Shell',
      hintLine: 'Run "ps" to list services, "stop <service>" / "start <service>" one by one, "logs <service>", or "help".',
      inputPlaceholder: 'ps | stop <service> | start <service> | logs <service> | health',
      runningPlaceholder: 'Running...',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      clearBtn: 'Clear',
      expandBtn: 'Expand',
      compactBtn: 'Compact',
      stopBtn: 'Stop',
      startBtn: 'Start',
      explorerTitle: 'Authenticated HTTP / API Explorer',
      servicesHeading: 'Services',
      allLevel: 'ALL',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      refreshBtn: 'Refresh',
      liveBadge: 'LIVE',
      pausedBadge: 'PAUSED',
      stoppedBadge: 'STOPPED',
      runningBadge: 'RUNNING',
      reqShort: 'req',
      linesWord: 'lines',
      emptyLines: 'No log lines match this filter.',
      stopShortcutTitle: 'Stop service (Ctrl+C)',
      startTitle: 'Start service',
    },
    gateways: {
      title: 'External Gateway Adapters',
      subtitle: 'Mobile Money (Telebirr / CBE Birr), USSD (*842#) & PostgreSQL health',
      refresh: 'Probe Gateways',
      simulateTimeout: 'Simulate Timeout',
      resetProbe: 'Normal Probe',
      timeoutBanner: 'Timeout simulation active: Mobile Money adapters are reporting degraded latency (5000ms).',
      modeLabel: 'Mode',
      languagesLabel: 'Languages',
      hmacLabel: 'HMAC Webhook',
      configured: 'Configured',
      missing: 'Missing',
      healthy: 'Healthy',
      degraded: 'Degraded',
      liveMode: 'Live',
      simulatedMode: 'Simulated',
      allSmoothTitle: 'Gateway adapters are running smoothly',
      allSmoothSubtitle: 'All external payment, telecom, and database gateways are healthy and operational.',
      degradedSmoothTitle: 'Degraded gateway latency detected',
      degradedSmoothSubtitle: 'One or more external adapters exceeded normal response thresholds.',
      latencyLabel: 'Latency',
      checkedLabel: 'Last Checked',
      requestsLabel: 'Requests',
      succeededLabel: 'Succeeded',
      failedLabel: 'Failed',
      successRateLabel: 'Success rate',
      trafficTitle: '12h Request Volume',
      gatewayCol: 'Gateway',
      statusCol: 'Status',
      ofWord: 'of',
      runningLiveLabel: 'Running live',
      failedRequestsLabel: 'Failed requests',
      slowestHintPrefix: 'Slowest is',
      atWord: 'at',
      degradedAdaptersHint: 'adapter(s) reporting high latency',
      requestsSuffix: 'requests',
      mobileMoneyFailHint: 'of them on mobile money',
      otherSimulatedPrefix: 'The other',
      otherSimulatedSuffix: 'are simulated',
      allLiveHint: 'All adapters running live',
      requestsPerHourPrefix: 'Requests per hour, busiest at',
      hourLabel: 'Hour',
      adaptersListTitle: 'Gateway Adapters',
      failureTrendTitle: '12h Failure Trend',
      outcomeSplitTitle: 'Outcome Split',
      peakLabel: 'Peak',
      names: {
        telebirr: 'Telebirr Mobile Money',
        cbe_birr: 'CBE Birr Mobile Money',
        ussd_sms: 'USSD (*842#) & Multilingual SMS',
        postgres_cron: 'PostgreSQL 18 Primary + Seat-Lock Cron',
      },
    },
    accounts: {
      title: 'Platform Accounts',
      subtitle: 'View all accounts, add System Admins, and manage Passenger & Driver status',
      provisionBtn: '+ Add System Admin',
      searchLabel: 'Search Accounts',
      searchPlaceholder: 'Search by name, email, phone, scope, or ID...',
      allTopTier: 'All Roles',
      directoryCaption: 'All Platform Accounts Directory',
      modalTitle: 'Add System Admin',
      cancel: 'Cancel',
      createBtn: 'Add System Admin',
      name: 'Full Name',
      email: 'Email',
      phone: 'Phone (+251...)',
      password: 'Initial Password',
      role: 'Role',
      region: 'Jurisdiction / Region',
      preferredLang: 'Preferred Language',
      status: 'Status',
      action: 'Action',
      active: 'Active',
      suspended: 'Suspended',
      locked: 'Locked',
      activate: 'Activate',
      suspend: 'Suspend',
      unlock: 'Unlock',
      rbacTitle: '7-Role RBAC Guard Summary',
      failsSuffix: 'fails',
      federalManagerLabel: 'Federal Manager',
      regionalManagerLabel: 'Regional Manager',
      updatedActive: 'Account activated successfully.',
      updatedSuspended: 'Account suspended successfully.',
      unlockedBanner: 'Account lockout cleared.',
    },
    audit: {
      title: 'Audit Stream (Read-Only)',
      subtitle: 'Append-only operational log inspection with cursor pagination & exports',
      actionLabel: 'Action',
      entityLabel: 'Entity',
      fromLabel: 'From',
      toLabel: 'To',
      filterAction: 'Action contains...',
      filterRole: 'Actor Role',
      filterEntity: 'Entity type...',
      allRoles: 'All Roles',
      applyFilters: 'Apply Filters',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      tableCaption: 'Immutable Audit Stream',
      colId: 'ID',
      colAction: 'Action',
      colEntity: 'Entity',
      colActorRole: 'Actor Role',
      colChannel: 'Channel',
      colTimestamp: 'Timestamp',
      colDetail: 'Detail',
      loadMore: 'Load Older Events',
      inspect: 'Inspect Diff',
      drawerTitle: 'Audit Event Details',
      drawerId: 'ID',
      drawerAction: 'Action',
      drawerEntity: 'Entity',
      drawerActor: 'Actor',
      drawerChannel: 'Channel',
      drawerTimestamp: 'Timestamp',
      previousValue: 'Previous Value',
      newValue: 'New Value',
      close: 'Close',
      noEvents: 'No audit events match the active filters.',
      filtersTitle: 'Filters',
      liveUpdates: 'Live Updates',
      showingPrefix: 'Showing',
      ofWord: 'of',
      entriesSuffix: 'entries',
      groupEvent: 'Event Criteria',
      groupTime: 'Time Range',
      presetAll: 'All',
      presetToday: 'Today',
      preset7d: '7d',
      preset30d: '30d',
      resetBtn: 'Reset',
      activeWord: 'active',
      clearWord: 'Clear',
      allStatuses: 'All Statuses',
      searchServicesPlaceholder: 'Search service, log file, or latest message...',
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
      subtitle: 'Runtime parameters, security limits, feature flags & retention policies (audited changes)',
      saveBtn: 'Save Configuration',
      saving: 'Saving...',
      resetBtn: 'Reset Defaults',
      unsavedBadge: 'Unsaved changes',
      savedBanner: 'Configuration updated and recorded in immutable AuditLog.',
      lockTtl: 'Seat Lock Hold TTL (minutes)',
      sweepInterval: 'Lock Expiry Sweep Interval (seconds)',
      maxAttempts: 'Login Lockout Threshold (attempts)',
      lockoutMinutes: 'Lockout Window (minutes)',
      ussdCode: 'USSD Shortcode',
      maintenanceMode: 'Maintenance Mode',
      readOnlyNote: 'Operational trip, fare, and payment records remain strictly read-only for Developer accounts.',
      updatedLabel: 'Updated',
      secBooking: 'Booking & Seat-Lock Engine',
      secBookingSub: 'Seat reservation holds, expiry sweeps & payment webhook timing',
      secSecurity: 'Authentication & API Security',
      secSecuritySub: 'Lockout protection, token expiry, rate limits & allowed origins',
      secTelecom: 'Telecom, Messaging & Feature Flags',
      secTelecomSub: 'USSD/SMS integration behavior, default locale & operational switches',
      secObservability: 'Retention & Observability',
      secObservabilitySub: 'Audit/log retention windows, polling cadence & slow-query alerts',
      maxHolds: 'Max Concurrent Holds / Passenger',
      webhookGrace: 'Webhook Grace Window (seconds)',
      jwtTtl: 'JWT Access Token TTL (minutes)',
      apiRateLimit: 'API Rate Limit (req / min)',
      authRateLimit: 'Auth Rate Limit (req / 15 min)',
      corsOrigins: 'Allowed CORS Origins',
      addOriginBtn: 'Add',
      corsInvalidHint: 'Enter a valid origin starting with http:// or https:// (or *).',
      corsEmptyHint: 'No allowed origins configured yet.',
      removeOriginLabel: 'Remove origin',
      defaultLang: 'Default Platform Language',
      gatewayMode: 'Payment Gateway Mode',
      smsRetries: 'SMS Retry Attempts',
      auditRetention: 'Audit Log Retention (days)',
      logRetention: 'Service Log Retention (days)',
      metricsInterval: 'Telemetry Poll Interval (seconds)',
      slowQueryMs: 'Slow Query Threshold (ms)',
      maintenanceDesc: 'Display maintenance banner across all portals',
      allowWalkIn: 'Allow Walk-in Reservations',
      allowWalkInDesc: 'Permit station operators to sell counter tickets',
      enforceHmac: 'Enforce HMAC Webhook Signatures',
      enforceHmacDesc: 'Reject unsigned Telebirr / CBE Birr callbacks',
      verboseLogging: 'Verbose Request Logging',
      verboseLoggingDesc: 'Capture redacted payload metadata in developer logs',
      simulatedOpt: 'Simulated (Sandbox)',
      liveOpt: 'Live (Production)',
      extPersistHint: 'All configuration parameters persist on the backend and are recorded in the immutable AuditLog.',
    },
    roles: {
      DEVELOPER: 'System Admin',
      FEDERAL_MANAGER: 'Federal Manager',
      REGIONAL_MANAGER: 'Regional Manager',
      STATION_MANAGER: 'Station Manager',
      STATION_OPERATOR: 'Station Operator',
      DRIVER: 'Driver',
      PASSENGER: 'Passenger',
      SYSTEM: 'System',
      USSD_GUEST: 'USSD Guest',
    },
    auditActions: {
      ACCOUNT_LOCKOUT_CLEARED: 'Account Lockout Cleared',
      ACCOUNT_STATUS_TOGGLED: 'Account Status Toggled',
      APPROVE_DEPARTURE: 'Approve Departure',
      CORRIDOR_CAPACITY_REVIEWED: 'Corridor Capacity Reviewed',
      DEMAND_SPLIT_CHECKED: 'Demand Split Checked',
      DEVELOPER_BACKUP_CREATED: 'Backup Created',
      DEVELOPER_BACKUP_DELETED: 'Backup Deleted',
      DEVELOPER_BACKUP_RESTORED: 'Backup Restored',
      DEVELOPER_CONFIG_UPDATED: 'Config Updated',
      DEVELOPER_LOGGED_IN: 'System Admin Logged In',
      DEVELOPER_OPERATIONAL_API_PAUSED: 'Operational API Paused',
      DEVELOPER_OPERATIONAL_API_RESUMED: 'Operational API Resumed',
      DEVELOPER_SEAT_LOCK_SWEEP_TRIGGERED: 'Seat-Lock Sweep Triggered',
      DEVELOPER_SERVICE_STARTED: 'Service Started',
      DEVELOPER_SERVICE_STOPPED: 'Service Stopped',
      DRIVER_SETTLEMENT_PAID: 'Driver Settlement Paid',
      FEDERAL_MANAGER_PROVISIONED: 'Federal Manager Provisioned',
      FLAGGED_DEPARTURE_REVIEWED: 'Flagged Departure Reviewed',
      OPERATOR_SHIFT_ASSIGNED: 'Operator Shift Assigned',
      PASSENGER_LOGGED_IN: 'Passenger Logged In',
      PASSENGER_LOGIN_FAILED: 'Passenger Login Failed',
      PASSENGER_REGISTERED: 'Passenger Registered',
      PAYMENT_CONFIRMED: 'Payment Confirmed',
      PAYMENT_INITIATED: 'Payment Initiated',
      PAYMENT_LATE_REFUND_PENDING: 'Late Refund Pending',
      PAYMENT_METHOD_BLOCKED: 'Payment Method Blocked',
      REGIONAL_MANAGER_PROVISIONED: 'Regional Manager Provisioned',
      REGIONAL_STATION_AUDITED: 'Regional Station Audited',
      REJECT_DEPARTURE: 'Reject Departure',
      RESERVATION_CONFIRMED: 'Reservation Confirmed',
      RESERVATION_EXPIRED: 'Reservation Expired',
      RESERVATION_HELD: 'Reservation Held',
      RESERVATION_RELEASED: 'Reservation Released',
      ROUTE_CORRIDOR_VERIFIED: 'Route Corridor Verified',
      STATION_MANAGER_PROVISIONED: 'Station Manager Provisioned',
      TRIP_ANNOUNCED: 'Trip Announced',
      TRIP_ARRIVED: 'Trip Arrived',
      TRIP_DELAY_RECORDED: 'Trip Delay Recorded',
      TRIP_DEPARTED: 'Trip Departed',
      TRIP_REQUEST_CREATED: 'Trip Request Created',
      UPDATE_OFFICIAL_FARE: 'Update Official Fare',
      WALKIN_RESERVATION_CREATED: 'Walk-in Reservation Created',
    },
    auditEntities: {
      Approval: 'Approval',
      Backup: 'Backup',
      Developer: 'System Admin',
      DriverSettlement: 'Driver Settlement',
      FederalManager: 'Federal Manager',
      Job: 'Job',
      Passenger: 'Passenger',
      Payment: 'Payment',
      RegionalManager: 'Regional Manager',
      Reservation: 'Reservation',
      Route: 'Route',
      Service: 'Service',
      Station: 'Station',
      StationManager: 'Station Manager',
      StationOperator: 'Station Operator',
      SystemConfig: 'System Config',
      Trip: 'Trip',
      TripRequest: 'Trip Request',
    },
    auditChannels: {
      Mobile: 'Mobile',
      USSD: 'USSD',
      WalkIn: 'Walk-In',
      Web: 'Web',
      Webhook: 'Webhook',
      SystemCron: 'System Cron',
    },
    regions: {
      NATIONAL: 'National (Ministry of Logistics)',
      AA: 'Addis Ababa',
      AM: 'Amhara',
      DD: 'Dire Dawa',
      OR: 'Oromia',
      SD: 'Sidama',
      SE: 'South Ethiopia',
      SM: 'Somali',
      TG: 'Tigray',
    },
    names: {
      'Lemi Gobena': 'Lemi Gobena',
      'Safar Dev Admin': 'Safar Dev Admin',
      'Dr. Solomon Mengistu': 'Dr. Solomon Mengistu',
      'W/ro Mekdes Tadesse': 'W/ro Mekdes Tadesse',
      'AA Regional Manager': 'AA Regional Manager',
      'Berhane Gebru': 'Berhane Gebru',
      'Chaltu Lemma': 'Chaltu Lemma',
      'Dagnachew Wotango': 'Dagnachew Wotango',
      'Halima Yusuf': 'Halima Yusuf',
      'Tewodros Ayele': 'Tewodros Ayele',
    },
  },
  AM: {
    consoleRole: 'የስርዓት አስተዳዳሪ ኮንሶል',
    readOnlyScope: 'የስርዓት ምርመራ እና ክትትል',
    signOut: 'ውጣ',
    signInTitle: 'የስርዓት አስተዳዳሪ መግቢያ',
    signInButton: 'ግባ',
    signingIn: 'በመግባት ላይ...',
    previewDemoBtn: 'የቅድመ-እይታ ሁነታ ክፈት (Demo)',
    emailLabel: 'ኢሜይል',
    passwordLabel: 'የይለፍ ቃል',
    liveModeBadge: 'ቀጥታ',
    offlineModeBadge: 'ቅድመ-እይታ',
    roleLabel: 'ሚና: ስርዓት አስተዳዳሪ',
    shortcutsHint: 'ከገቡ በኋላ Ctrl+K ይጠቀሙ',
    nav: {
      observability: 'ክትትል',
      developerTools: 'አስተዳደር',
      diagnostics: 'አጠቃላይ እይታ',
      logs: 'የፖርታል እና የባክኤንድ ሎጎች',
      services: 'አገልግሎቶች',
      profile: 'መገለጫ',
      terminal: 'ተርሚናል',
      accounts: 'መለያዎች',
      gateways: 'ጌትዌዮች',
      audit: 'የኦዲት መዝገብ',
      workbench: 'መገልገያዎች',
      config: 'የስርዓት ቅንብር',
      cliDrawer: 'CLI ተርሚናል',
      readOnlyFlag: 'እይታ ብቻ',
    },
    topbar: {
      searchPlaceholder: 'ትዕዛዝ ፈልግ...',
      cliButton: 'CLI',
      themeLight: 'ብሩህ',
      themeDark: 'ጨለማ',
      menuLabel: 'የአሰሳ ምናሌ ክፈት/ዝጋ',
    },
    palette: {
      placeholder: 'ገጽ፣ ትዕዛዝ ወይም ቅንብር ይጻፉ...',
      noMatches: 'ተዛማጅ ትዕዛዝ አልተገኘም',
      navigateGroup: 'ገጾች',
      actionsGroup: 'ተግባራት',
      preferencesGroup: 'ምርጫዎች',
      toggleCli: 'የታችኛው CLI ተርሚናል ክፈት/ዝጋ',
      switchToLight: 'ወደ ብሩህ ገጽታ ቀይር',
      switchToDark: 'ወደ ጨለማ ገጽታ ቀይር',
      langEn: 'ቋንቋ: English (EN)',
      langAm: 'ቋንቋ: አማርኛ (AM)',
      langAo: 'ቋንቋ: Afaan Oromo (AO)',
      signOutAction: 'ከገንቢ ኮንሶል ውጣ',
    },
    dashboard: {
      title: 'የስርዓት አጠቃላይ እይታ',
      subtitle: 'የኤፒአይ ጤና፣ ንቁ የስርዓት ተጠቃሚዎች፣ የአገልግሎት ቴሌሜትሪ እና ፍጥነት',
      refresh: 'አድስ',
      refreshing: 'በማደስ ላይ...',
      openLogs: 'ሎጎች',
      openTerminal: 'ተርሚናል',
      apiStatus: 'የአገልግሎት ሁኔታ',
      activeUsers: 'ንቁ የስርዓት ተጠቃሚዎች',
      activeDrivers: 'ንቁ አሽከርካሪዎች',
      avgResponse: 'አማካይ API ፍጥነት',
      seatLockCron: 'የመቀመጫ መቆለፊያ ክሮን',
      activeGateways: 'ጤናማ ጌትዌዮች',
      activeSeatLocks: 'ንቁ መቀመጫ መቆለፊያዎች',
      passengersShort: 'ተጓዥ',
      driversShort: 'ሹፌር',
      staffShort: 'ሰራተኛ',
      nidShare: 'NID የተረጋገጠ',
      healthyLabel: 'ጤናማ',
      degradedLabel: 'ዝቅተኛ',
      reqLabel: 'ጥያቄ',
      errLabel: 'ስህተት',
      roleDistributionTitle: 'የ7-ሚና መለያ ስርጭት',
      totalLabel: 'ጠቅላላ',
      runtimeTitle: 'የስርዓት እና ዳታቤዝ ቴሌሜትሪ',
      heapMemory: 'Heap ማህደረ ትውስታ',
      nodeRuntime: 'Node ስሪት',
      processRss: 'RSS ማህደረ ትውስታ',
      seatLockTtl: 'የመቀመጫ መቆለፊያ ጊዜ',
      lockedLabel: 'የተያዘ',
      uptime: 'የሰራበት ጊዜ',
      latencyTableTitle: 'የኤፒአይ ምላሽ ፍጥነት',
      routeGroup: 'የመስመር ቡድን',
      requests: 'ጥያቄዎች',
      errors: 'ስህተቶች',
      avgLatency: 'አማካይ (ms)',
      profileCol: 'ንጽጽር',
      maxLatency: 'ከፍተኛ (ms)',
      lastStatus: 'HTTP ሁኔታ',
      topAccountsTitle: 'ዋና ዋና መለያዎች',
      runSweepQuick: 'የመቀመጫ ጽዳት አስኪድ',
    },
    logsPage: {
      title: 'የፖርታል እና የባክኤንድ ሎጎች',
      subtitle: 'ማንኛውንም ፖርታል ወይም ባክኤንድ በመጫን ሎጎችን በተርሚናል መስኮት ይመልከቱ',
      refresh: 'አድስ',
      syncing: 'በማምጣት ላይ...',
      filterAll: 'ሁሉም',
      filterBackend: 'ባክኤንድ API',
      filterWeb: 'ድረ-ገጽ ፖርታል',
      filterMobile: 'ሞባይል መተግበሪያ',
      filterGateway: 'ጌትዌይ',
      stoppedBadge: 'ቆሟል',
      stopBtn: 'አቁም',
      startBtn: 'ጀምር',
      viewLogsBtn: 'ሎግ እይ',
      lineSingular: 'መስመር',
      linePlural: 'መስመሮች',
      overlayCopy: 'ሎግ ቅዳ',
      overlayCopied: 'ተቀድቷል',
      overlayDownload: '.log አውርድ',
      overlayClose: 'ዝጋ',
      overlaySearchPlaceholder: 'ሎጎችን በቃል ወይም በድርጊት ፈልግ...',
      overlayEmpty: 'ከማጣሪያው ጋር የሚዛመድ ሎግ የለም።',
    },
    terminal: {
      title: 'የገንቢ ተርሚናል',
      subtitle: 'ባክኤንዱን፣ ዳታቤዙን እና ፖርታሎችን አንድ በአንድ ያቁሙ፣ ያስጀምሩ ወይም ሎጎችን ይመልከቱ',
      dockLabel: 'የታችኛው CLI ተርሚናል',
      targetsTitle: 'አንድ-በአንድ የአገልግሎት ቁጥጥር',
      targetsSubtitle: 'አገልግሎቶችን በተናጠል ያቁሙ/ያስጀምሩ ወይም ከላይ stop <id> / start <id> ይጻፉ',
      welcomeLine: 'safar-cli • የአገልግሎት መቆጣጠሪያ እና ሎግ ተርሚናል',
      hintLine: '"ps" ለዝርዝር፣ "stop <service>" / "start <service>" አንድ በአንድ፣ "logs <service>" ወይም "help" ይጻፉ።',
      inputPlaceholder: 'ps | stop <service> | start <service> | logs <service> | health',
      runningPlaceholder: 'በሂደት ላይ...',
      copyBtn: 'ቅዳ',
      copiedBtn: 'ተቀድቷል',
      clearBtn: 'አጽዳ',
      expandBtn: 'አስፋ',
      compactBtn: 'አጥብብ',
      stopBtn: 'አቁም',
      startBtn: 'ጀምር',
      explorerTitle: 'HTTP / API ሞካሪ',
      servicesHeading: 'አገልግሎቶች',
      allLevel: 'ሁሉም',
      pauseBtn: 'አቁም',
      resumeBtn: 'ቀጥል',
      refreshBtn: 'አድስ',
      liveBadge: 'ቀጥታ',
      pausedBadge: 'የቆመ',
      stoppedBadge: 'ቆሟል',
      runningBadge: 'በስራ ላይ',
      reqShort: 'ጥያቄ',
      linesWord: 'መስመሮች',
      emptyLines: 'ከዚህ ማጣሪያ ጋር የሚዛመድ የሎግ መስመር የለም።',
      stopShortcutTitle: 'አገልግሎቱን አቁም (Ctrl+C)',
      startTitle: 'አገልግሎቱን ጀምር',
    },
    gateways: {
      title: 'ውጫዊ ጌትዌይ አዳፕተሮች',
      subtitle: 'ቴሌብር፣ ሲቢኢ ብር፣ USSD (*842#) እና PostgreSQL ጤና',
      refresh: 'ጌትዌዮችን ፈትሽ',
      simulateTimeout: 'ጊዜ ማለፍን አስመስል',
      resetProbe: 'መደበኛ ፍተሻ',
      timeoutBanner: 'የጊዜ ማለፍ ሙከራ ነቅቷል: የሞባይል ገንዘብ አዳፕተሮች ዘግይተዋል (5000ms)።',
      modeLabel: 'ሁነታ',
      languagesLabel: 'ቋንቋዎች',
      hmacLabel: 'HMAC Webhook',
      configured: 'ተዘጋጅቷል',
      missing: 'አልተዘጋጀም',
      healthy: 'ጤናማ',
      degraded: 'ዝቅተኛ',
      liveMode: 'ቀጥታ',
      simulatedMode: 'የተመሰለ',
      allSmoothTitle: 'የጌትዌይ አዳፕተሮች በተረጋጋ ሁኔታ እየሰሩ ነው',
      allSmoothSubtitle: 'ሁሉም የክፍያ፣ የቴሌኮም እና የዳታቤዝ ጌትዌዮች ጤናማ እና ዝግጁ ናቸው።',
      degradedSmoothTitle: 'የጌትዌይ መዘግየት ተገኝቷል',
      degradedSmoothSubtitle: 'አንድ ወይም ከዚያ በላይ ውጫዊ አዳፕተሮች መደበኛ የምላሽ ጊዜ አልፈዋል።',
      latencyLabel: 'ፍጥነት',
      checkedLabel: 'የተፈተሸበት',
      requestsLabel: 'ጠቅላላ ጥያቄዎች',
      succeededLabel: 'የተሳኩ',
      failedLabel: 'የወደቁ',
      successRateLabel: 'የስኬት መጠን',
      trafficTitle: 'የ12 ሰዓት የጥያቄ ግራፍ',
      gatewayCol: 'ጌትዌይ',
      statusCol: 'ሁኔታ',
      ofWord: 'ከ',
      runningLiveLabel: 'ቀጥታ የሚሰሩ',
      failedRequestsLabel: 'የወደቁ ጥያቄዎች',
      slowestHintPrefix: 'በጣም ዘግይቶ የመጣው',
      atWord: 'በ',
      degradedAdaptersHint: 'አዳፕተር(ሮች) መዘግየት አሳይተዋል',
      requestsSuffix: 'ጥያቄዎች',
      mobileMoneyFailHint: 'ከእነዚህ ውስጥ በሞባይል ገንዘብ',
      otherSimulatedPrefix: 'ቀሪዎቹ',
      otherSimulatedSuffix: 'የተመሰሉ ናቸው',
      allLiveHint: 'ሁሉም አዳፕተሮች በቀጥታ እየሰሩ ነው',
      requestsPerHourPrefix: 'በሰዓት የቀረቡ ጥያቄዎች፣ ከፍተኛው በ',
      hourLabel: 'ሰዓት',
      adaptersListTitle: 'የጌትዌይ አዳፕተሮች',
      failureTrendTitle: 'የ12 ሰዓት የውድቀት አዝማሚያ',
      outcomeSplitTitle: 'የውጤት ክፍፍል',
      peakLabel: 'ከፍተኛ',
      names: {
        telebirr: 'ቴሌብር ሞባይል ገንዘብ',
        cbe_birr: 'ሲቢኢ ብር ሞባይል ገንዘብ',
        ussd_sms: 'USSD (*842#) እና ብዙ ቋንቋ SMS',
        postgres_cron: 'PostgreSQL 18 ዋና + የመቀመጫ መቆለፊያ ክሮን',
      },
    },
    accounts: {
      title: 'የመድረክ መለያዎች',
      subtitle: 'ሁሉንም መለያዎች ይመልከቱ፣ ስርዓት አስተዳዳሪ ይጨምሩ እና የተሳፋሪ/አሽከርካሪ ሁኔታ ያስተዳድሩ',
      provisionBtn: '+ ስርዓት አስተዳዳሪ ጨምር',
      searchLabel: 'መለያ ፈልግ',
      searchPlaceholder: 'በስም፣ ኢሜይል፣ ስልክ ወይም መለያ ፈልግ...',
      allTopTier: 'ሁሉም ሚናዎች',
      directoryCaption: 'የሁሉም መለያዎች ዝርዝር',
      modalTitle: 'ስርዓት አስተዳዳሪ ጨምር',
      cancel: 'ሰርዝ',
      createBtn: 'ስርዓት አስተዳዳሪ ጨምር',
      name: 'ሙሉ ስም',
      email: 'ኢሜይል',
      phone: 'ስልክ (+251...)',
      password: 'የይለፍ ቃል',
      role: 'ሚና',
      region: 'ክልል / ወሰን',
      preferredLang: 'ተመራጭ ቋንቋ',
      status: 'ሁኔታ',
      action: 'እርምጃ',
      active: 'ንቁ',
      suspended: 'የታገደ',
      locked: 'ተቆልፏል',
      activate: 'አንቃ',
      suspend: 'አግድ',
      unlock: 'ክፈት',
      rbacTitle: 'የ7-ሚና RBAC ፍቃድ ማጠቃለያ',
      failsSuffix: 'ውድቀቶች',
      federalManagerLabel: 'የፌዴራል ኃላፊ',
      regionalManagerLabel: 'የክልል ኃላፊ',
      updatedActive: 'መለያው በተሳካ ሁኔታ ነቅቷል።',
      updatedSuspended: 'መለያው በተሳካ ሁኔታ ታግዷል።',
      unlockedBanner: 'የመለያው መቆለፊያ ተከፍቷል።',
    },
    audit: {
      title: 'የኦዲት መዝገብ (ንባብ-ብቻ)',
      subtitle: 'የማይሻር የእንቅስቃሴ መዝገብ ፍተሻ እና ወደ ውጭ መላክ',
      actionLabel: 'ድርጊት',
      entityLabel: 'አካል',
      fromLabel: 'ከ',
      toLabel: 'እስከ',
      filterAction: 'ድርጊት ፈልግ...',
      filterRole: 'የተጠቃሚ ሚና',
      filterEntity: 'የመዝገብ አይነት...',
      allRoles: 'ሁሉም ሚናዎች',
      applyFilters: 'አጣራ',
      exportCsv: 'CSV አውርድ',
      exportJson: 'JSON አውርድ',
      tableCaption: 'የማይሻር የኦዲት መዝገብ',
      colId: 'መለያ',
      colAction: 'ድርጊት',
      colEntity: 'መዝገብ',
      colActorRole: 'ሚና',
      colChannel: 'መንገድ',
      colTimestamp: 'ሰዓት',
      colDetail: 'ዝርዝር',
      loadMore: 'ቀደም ያሉ መዝገቦችን ጫን',
      inspect: 'ዝርዝር እይ',
      drawerTitle: 'የኦዲት መዝገብ ዝርዝር',
      drawerId: 'መለያ',
      drawerAction: 'ድርጊት',
      drawerEntity: 'አካል',
      drawerActor: 'ተጠቃሚ',
      drawerChannel: 'መንገድ',
      drawerTimestamp: 'ሰዓት',
      previousValue: 'የቀድሞ ዋጋ',
      newValue: 'አዲስ ዋጋ',
      close: 'ዝጋ',
      noEvents: 'ከማጣሪያው ጋር የሚዛመድ መዝገብ የለም።',
      filtersTitle: 'ማጣሪያዎች',
      liveUpdates: 'ቀጥታ ዝማኔዎች',
      showingPrefix: 'የሚታዩት',
      ofWord: 'ከ',
      entriesSuffix: 'መዝገቦች',
      groupEvent: 'የክስተት መስፈርቶች',
      groupTime: 'የጊዜ ክልል',
      presetAll: 'ሁሉም',
      presetToday: 'ዛሬ',
      preset7d: '7 ቀን',
      preset30d: '30 ቀን',
      resetBtn: 'ዳግም አስጀምር',
      activeWord: 'ንቁ',
      clearWord: 'አጽዳ',
      allStatuses: 'ሁሉም ሁኔታዎች',
      searchServicesPlaceholder: 'አገልግሎት፣ ፋይል ወይም መልእክት ፈልግ...',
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
      subtitle: 'የስርዓት ገደቦች፣ የደህንነት ፖሊሲዎች፣ ባህሪያት እና የመረጃ ማቆያ ጊዜ',
      saveBtn: 'ቅንብር አስቀምጥ',
      saving: 'በማስቀመጥ ላይ...',
      resetBtn: 'ነባሪዎችን መልስ',
      unsavedBadge: 'ያልተቀመጡ ለውጦች',
      savedBanner: 'ቅንብሩ ተዘምኗል እና በኦዲት መዝገብ ተመዝግቧል።',
      lockTtl: 'የመቀመጫ መቆለፊያ ጊዜ (ደቂቃ)',
      sweepInterval: 'የማጽጃ ክፍተት (ሰከንድ)',
      maxAttempts: 'የመግቢያ ሙከራ ገደብ',
      lockoutMinutes: 'የእገዳ ጊዜ (ደቂቃ)',
      ussdCode: 'የUSSD ኮድ',
      maintenanceMode: 'የጥገና ሁነታ',
      readOnlyNote: 'የጉዞ፣ የታሪፍ እና የክፍያ መረጃዎች ለገንቢ መለያ ንባብ-ብቻ ናቸው።',
      updatedLabel: 'የተዘመነው',
      secBooking: 'የቦታ ማስያዣ እና መቀመጫ መቆለፊያ',
      secBookingSub: 'የመቀመጫ ጊዜ፣ የማጽጃ ክፍተት እና የክፍያ webhook ጥበቃ',
      secSecurity: 'ማረጋገጫ እና የAPI ደህንነት',
      secSecuritySub: 'የመግቢያ እገዳ፣ የቶከን ጊዜ፣ የጥያቄ ገደብ እና CORS',
      secTelecom: 'ቴሌኮም፣ መልእክት እና መቆጣጠሪያዎች',
      secTelecomSub: 'USSD/SMS፣ ነባሪ ቋንቋ እና የስርዓት ማብሪያ/ማጥፊያዎች',
      secObservability: 'የመዝገብ ማቆያ እና ክትትል',
      secObservabilitySub: 'የኦዲት/ሎግ ማቆያ ቀናት እና የዘገየ ጥያቄ ማስጠንቀቂያ',
      maxHolds: 'ከፍተኛ ተደራራቢ መቀመጫ / ተሳፋሪ',
      webhookGrace: 'የWebhook መጠበቂያ ጊዜ (ሰከንድ)',
      jwtTtl: 'የJWT ቶከን ጊዜ (ደቂቃ)',
      apiRateLimit: 'የAPI ገደብ (ጥያቄ / ደቂቃ)',
      authRateLimit: 'የመግቢያ ገደብ (ጥያቄ / 15 ደቂቃ)',
      corsOrigins: 'የተፈቀዱ CORS አድራሻዎች',
      addOriginBtn: 'አክል',
      corsInvalidHint: 'በ http:// ወይም https:// የሚጀምር ትክክለኛ አድራሻ (ወይም *) ያስገቡ።',
      corsEmptyHint: 'እስካሁን የተፈቀደ አድራሻ የለም።',
      removeOriginLabel: 'አድራሻ አስወግድ',
      defaultLang: 'ነባሪ የስርዓት ቋንቋ',
      gatewayMode: 'የክፍያ ጌትዌይ ሁነታ',
      smsRetries: 'የSMS ዳግም መሞከሪያ ብዛት',
      auditRetention: 'የኦዲት መዝገብ ማቆያ (ቀናት)',
      logRetention: 'የአገልግሎት ሎግ ማቆያ (ቀናት)',
      metricsInterval: 'የቴሌሜትሪ እድሳት (ሰከንድ)',
      slowQueryMs: 'የዘገየ መጠይቅ ገደብ (ms)',
      maintenanceDesc: 'በሁሉም ፖርታሎች ላይ የጥገና ማስታወቂያ አሳይ',
      allowWalkIn: 'የመስኮት ሽያጭ ፍቀድ',
      allowWalkInDesc: 'የጣቢያ ኦፕሬተሮች በአካል ትኬት እንዲሸጡ ፍቀድ',
      enforceHmac: 'የHMAC Webhook ፊርማ አስገድድ',
      enforceHmacDesc: 'ፊርማ የሌላቸውን የክፍያ ጥሪዎች ውድቅ አድርግ',
      verboseLogging: 'ዝርዝር የጥያቄ ሎግ',
      verboseLoggingDesc: 'የጥያቄ መረጃዎችን በገንቢ ሎግ ውስጥ መዝግብ',
      simulatedOpt: 'የተመሰለ (Sandbox)',
      liveOpt: 'ቀጥታ (Production)',
      extPersistHint: 'ሁሉም የስርዓት ቅንብሮች በባክኤንድ ተቀምጠው በኦዲት መዝገብ ይመዘገባሉ።',
    },
    roles: {
      DEVELOPER: 'ስርዓት አስተዳዳሪ',
      FEDERAL_MANAGER: 'የፌዴራል ኃላፊ',
      REGIONAL_MANAGER: 'የክልል ኃላፊ',
      STATION_MANAGER: 'የጣቢያ ኃላፊ',
      STATION_OPERATOR: 'የጣቢያ ኦፕሬተር',
      DRIVER: 'አሽከርካሪ',
      PASSENGER: 'ተሳፋሪ',
      SYSTEM: 'ስርዓት',
      USSD_GUEST: 'የUSSD እንግዳ',
    },
    auditActions: {
      ACCOUNT_LOCKOUT_CLEARED: 'የመለያ መቆለፊያ ተከፍቷል',
      ACCOUNT_STATUS_TOGGLED: 'የመለያ ሁኔታ ተቀይሯል',
      APPROVE_DEPARTURE: 'መነሻ ጸድቋል',
      CORRIDOR_CAPACITY_REVIEWED: 'የመስመር አቅም ተገምግሟል',
      DEMAND_SPLIT_CHECKED: 'የፍላጎት ክፍፍል ተፈትሿል',
      DEVELOPER_BACKUP_CREATED: 'ምትኬ ተፈጥሯል',
      DEVELOPER_BACKUP_DELETED: 'ምትኬ ተሰርዟል',
      DEVELOPER_BACKUP_RESTORED: 'ምትኬ ተመልሷል',
      DEVELOPER_CONFIG_UPDATED: 'ቅንብር ተዘምኗል',
      DEVELOPER_LOGGED_IN: 'ስርዓት አስተዳዳሪ ገብቷል',
      DEVELOPER_OPERATIONAL_API_PAUSED: 'የስራ API ቆሟል',
      DEVELOPER_OPERATIONAL_API_RESUMED: 'የስራ API ቀጥሏል',
      DEVELOPER_SEAT_LOCK_SWEEP_TRIGGERED: 'የመቀመጫ መቆለፊያ ማጽጃ ተጀምሯል',
      DEVELOPER_SERVICE_STARTED: 'አገልግሎት ተጀምሯል',
      DEVELOPER_SERVICE_STOPPED: 'አገልግሎት ቆሟል',
      DRIVER_SETTLEMENT_PAID: 'የአሽከርካሪ ክፍያ ተከፍሏል',
      FEDERAL_MANAGER_PROVISIONED: 'የፌዴራል ኃላፊ ተፈጥሯል',
      FLAGGED_DEPARTURE_REVIEWED: 'ምልክት የተደረገበት መነሻ ተገምግሟል',
      OPERATOR_SHIFT_ASSIGNED: 'የኦፕሬተር ፈረቃ ተመድቧል',
      PASSENGER_LOGGED_IN: 'ተሳፋሪ ገብቷል',
      PASSENGER_LOGIN_FAILED: 'የተሳፋሪ መግቢያ አልተሳካም',
      PASSENGER_REGISTERED: 'ተሳፋሪ ተመዝግቧል',
      PAYMENT_CONFIRMED: 'ክፍያ ተረጋግጧል',
      PAYMENT_INITIATED: 'ክፍያ ተጀምሯል',
      PAYMENT_LATE_REFUND_PENDING: 'የዘገየ ተመላሽ በመጠባበቅ ላይ',
      PAYMENT_METHOD_BLOCKED: 'የክፍያ መንገድ ታግዷል',
      REGIONAL_MANAGER_PROVISIONED: 'የክልል ኃላፊ ተፈጥሯል',
      REGIONAL_STATION_AUDITED: 'የክልል ጣቢያ ኦዲት ተደርጓል',
      REJECT_DEPARTURE: 'መነሻ ውድቅ ተደርጓል',
      RESERVATION_CONFIRMED: 'ቦታ ማስያዝ ተረጋግጧል',
      RESERVATION_EXPIRED: 'ቦታ ማስያዝ ጊዜው አልፏል',
      RESERVATION_HELD: 'ቦታ ተይዟል',
      RESERVATION_RELEASED: 'ቦታ ተለቋል',
      ROUTE_CORRIDOR_VERIFIED: 'የመስመር ኮሪዶር ተረጋግጧል',
      STATION_MANAGER_PROVISIONED: 'የጣቢያ ኃላፊ ተፈጥሯል',
      TRIP_ANNOUNCED: 'ጉዞ ታውጇል',
      TRIP_ARRIVED: 'ጉዞ ደርሷል',
      TRIP_DELAY_RECORDED: 'የጉዞ መዘግየት ተመዝግቧል',
      TRIP_DEPARTED: 'ጉዞ ተነስቷል',
      TRIP_REQUEST_CREATED: 'የጉዞ ጥያቄ ተፈጥሯል',
      UPDATE_OFFICIAL_FARE: 'ይፋዊ ታሪፍ ተዘምኗል',
      WALKIN_RESERVATION_CREATED: 'የመስኮት ቦታ ማስያዝ ተፈጥሯል',
    },
    auditEntities: {
      Approval: 'ፍቃድ',
      Backup: 'ምትኬ',
      Developer: 'ስርዓት አስተዳዳሪ',
      DriverSettlement: 'የአሽከርካሪ ክፍያ',
      FederalManager: 'የፌዴራል ኃላፊ',
      Job: 'ስራ',
      Passenger: 'ተሳፋሪ',
      Payment: 'ክፍያ',
      RegionalManager: 'የክልል ኃላፊ',
      Reservation: 'ቦታ ማስያዝ',
      Route: 'መስመር',
      Service: 'አገልግሎት',
      Station: 'ጣቢያ',
      StationManager: 'የጣቢያ ኃላፊ',
      StationOperator: 'የጣቢያ ኦፕሬተር',
      SystemConfig: 'የስርዓት ቅንብር',
      Trip: 'ጉዞ',
      TripRequest: 'የጉዞ ጥያቄ',
    },
    auditChannels: {
      Mobile: 'ሞባይል',
      USSD: 'USSD',
      WalkIn: 'በአካል',
      Web: 'ድር',
      Webhook: 'Webhook',
      SystemCron: 'የስርዓት ክሮን',
    },
    regions: {
      NATIONAL: 'ብሔራዊ (የሎጂስቲክስ ሚኒስቴር)',
      AA: 'አዲስ አበባ',
      AM: 'አማራ',
      DD: 'ድሬዳዋ',
      OR: 'ኦሮሚያ',
      SD: 'ሲዳማ',
      SE: 'ደቡብ ኢትዮጵያ',
      SM: 'ሶማሌ',
      TG: 'ትግራይ',
    },
    names: {
      'Lemi Gobena': 'ለሚ ጎበና',
      'Safar Dev Admin': 'ሳፋር ገንቢ አስተዳዳሪ',
      'Dr. Solomon Mengistu': 'ዶ/ር ሰለሞን መንግስቱ',
      'W/ro Mekdes Tadesse': 'ወ/ሮ መቅደስ ታደሰ',
      'AA Regional Manager': 'የአዲስ አበባ ክልል ኃላፊ',
      'Berhane Gebru': 'ብርሃኔ ገብሩ',
      'Chaltu Lemma': 'ጫልቱ ለማ',
      'Dagnachew Wotango': 'ዳኛቸው ወታንጎ',
      'Halima Yusuf': 'ሃሊማ ዩሱፍ',
      'Tewodros Ayele': 'ቴዎድሮስ አየለ',
    },
  },
  AO: {
    consoleRole: 'Konsoolii Bulchaa Sirnaa',
    readOnlyScope: 'Qorannoo & Hordoffii Sirnaa',
    signOut: 'Ba’i',
    signInTitle: 'Seensa Bulchaa Sirnaa',
    signInButton: 'Seeni',
    signingIn: 'Seenaa jira...',
    previewDemoBtn: 'Dura-ilaalcha Bani (Demo)',
    emailLabel: 'Imeelii',
    passwordLabel: 'Jecha Iccitii',
    liveModeBadge: 'Kallattii',
    offlineModeBadge: 'Dura-ilaalcha',
    roleLabel: 'Gahee: Bulchaa Sirnaa',
    shortcutsHint: 'Erga seentee booda Ctrl+K fayyadami',
    nav: {
      observability: 'To’annoo',
      developerTools: 'Bulchiinsa',
      diagnostics: 'Cuunfaa',
      logs: 'Galmee Portal & Backend',
      services: 'Tajaajiloota',
      profile: 'Piroofayilii',
      terminal: 'Terminal',
      accounts: 'Herrega',
      gateways: 'Gateways',
      audit: 'Galmee Audit',
      workbench: 'Meeshaalee Bulchiinsaa',
      config: 'Qindaa’ina Sirnaa',
      cliDrawer: 'CLI Terminal',
      readOnlyFlag: 'Dubbisuu Qofa',
    },
    topbar: {
      searchPlaceholder: 'Ajaja barbaadi...',
      cliButton: 'CLI',
      themeLight: 'Ifa',
      themeDark: 'Dukkana',
      menuLabel: 'Baafata bani ykn cufi',
    },
    palette: {
      placeholder: 'Fuula, gocha ykn filannoo barreessi...',
      noMatches: 'Ajajni walsimu hin argamne',
      navigateGroup: 'Fuulota',
      actionsGroup: 'Gochoota',
      preferencesGroup: 'Filannoo',
      toggleCli: 'CLI Terminal jalaa bani/cufi',
      switchToLight: 'Gara Bifa Ifaatti Jijjiiri',
      switchToDark: 'Gara Bifa Dukkanaatti Jijjiiri',
      langEn: 'Afaan: English (EN)',
      langAm: 'Afaan: አማርኛ (AM)',
      langAo: 'Afaan: Afaan Oromo (AO)',
      signOutAction: 'Konsoolii keessaa ba’i',
    },
    dashboard: {
      title: 'Cuunfaa Sirnaa',
      subtitle: 'Fayyummaa API, baay’ina fayyadamtootaa, telemeetirii fi saffisa sirnaa',
      refresh: 'Haaromsuu',
      refreshing: 'Haaromsaa jira...',
      openLogs: 'Galmee',
      openTerminal: 'Terminal',
      apiStatus: 'Haala Tajaajilaa',
      activeUsers: 'Fayyadamtoota Sirnaa',
      activeDrivers: 'Konkolaachistoota',
      avgResponse: 'Saffisa API Giddugaleessaa',
      seatLockCron: 'Cron Cufa Teessoo',
      activeGateways: 'Gateway Fayyaa',
      activeSeatLocks: 'Teessoo Cufaman',
      passengersShort: 'imalaa',
      driversShort: 'konk',
      staffShort: 'hojj',
      nidShare: 'NID mirkanaa’e',
      healthyLabel: 'Fayyaa',
      degradedLabel: 'Hir’ate',
      reqLabel: 'gaaffii',
      errLabel: 'dogoggora',
      roleDistributionTitle: 'Raabsa Herrega Gahee 7',
      totalLabel: 'Walitti',
      runtimeTitle: 'Telemeetirii Runtime & Kuusdeetaa',
      heapMemory: 'Kuusaa Heap',
      nodeRuntime: 'Node Runtime',
      processRss: 'Process RSS',
      seatLockTtl: 'Yeroo Cufa Teessoo',
      lockedLabel: 'cufame',
      uptime: 'Yeroo Hojii',
      latencyTableTitle: 'Saffisa Deebii API',
      routeGroup: 'Garee Daandii',
      requests: 'Gaaffilee',
      errors: 'Dogoggora',
      avgLatency: 'Giddugaleessa (ms)',
      profileCol: 'Haala',
      maxLatency: 'Olaanaa (ms)',
      lastStatus: 'HTTP Dhumaa',
      topAccountsTitle: 'Herregota Ijoo',
      runSweepQuick: 'Qulqulleessaa Teessoo Raawwadhu',
    },
    logsPage: {
      title: 'Galmee Portal & Backend',
      subtitle: 'Galmee isaa terminal overlay keessatti ilaaluuf portal ykn backend kamiyyuu tuqi',
      refresh: 'Haaromsuu',
      syncing: 'Fidaa jira...',
      filterAll: 'Hunda',
      filterBackend: 'Backend API',
      filterWeb: 'Portalii Weebii',
      filterMobile: 'Appii Mobaayilaa',
      filterGateway: 'Gateway',
      stoppedBadge: 'Dhaabbate',
      stopBtn: 'Dhaabi',
      startBtn: 'Jalqabi',
      viewLogsBtn: 'Galmee Ilaali',
      lineSingular: 'sarara',
      linePlural: 'sararoota',
      overlayCopy: 'Galmee Garagalchi',
      overlayCopied: 'Garagalfame',
      overlayDownload: '.log Buusi',
      overlayClose: 'Cufi',
      overlaySearchPlaceholder: 'Galmee gochaa, qaama ykn jechaan barbaadi...',
      overlayEmpty: 'Sararri galmee ulaagaa kana guutu hin jiru.',
    },
    terminal: {
      title: 'Terminal Developer',
      subtitle: 'Backend, kuusdeetaa fi portaloota tokko tokkoon dhaabi, jalqabi ykn galmee ilaali',
      dockLabel: 'CLI Terminal Jalaa',
      targetsTitle: 'To’annoo Tajaajilaa Tokko Tokkoon',
      targetsSubtitle: 'Tajaajila kamiyyuu dhuunfaan dhaabi/jalqabi ykn oliitti stop <id> / start <id> barreessi',
      welcomeLine: 'safar-cli • To’annoo Tajaajilaa fi Galmee',
      hintLine: 'Tarree tajaajilaa arguuf "ps", tokko tokkoon dhaabuuf/jalqabuuf "stop <service>" / "start <service>", galmeef "logs <service>" barreessi.',
      inputPlaceholder: 'ps | stop <service> | start <service> | logs <service> | health',
      runningPlaceholder: 'Raawwachaa jira...',
      copyBtn: 'Garagalchi',
      copiedBtn: 'Garagalfame',
      clearBtn: 'Qulqulleessi',
      expandBtn: 'Bal’isi',
      compactBtn: 'Xiqqeessi',
      stopBtn: 'Dhaabi',
      startBtn: 'Jalqabi',
      explorerTitle: 'Qorataa HTTP / API Mirkanaa’aa',
      servicesHeading: 'Tajaajiloota',
      allLevel: 'HUNDA',
      pauseBtn: 'Tursiisi',
      resumeBtn: 'Itti fufi',
      refreshBtn: 'Haaromsuu',
      liveBadge: 'KALLATTII',
      pausedBadge: 'TURFAME',
      stoppedBadge: 'DHAABATE',
      runningBadge: 'HOJII IRRA',
      reqShort: 'gaaffii',
      linesWord: 'sarara',
      emptyLines: 'Sararri galmee ulaagaa kana guutu hin jiru.',
      stopShortcutTitle: 'Tajaajila dhaabi (Ctrl+C)',
      startTitle: 'Tajaajila jalqabi',
    },
    gateways: {
      title: 'Adaptoota Gateway Alaa',
      subtitle: 'Fayyummaa Telebirr, CBE Birr, USSD (*842#) fi PostgreSQL',
      refresh: 'Qoradhu',
      simulateTimeout: 'Yeroo Darbuu Yaali',
      resetProbe: 'Qorannoo Idilee',
      timeoutBanner: 'Yaaliin yeroo darbuu banaa dha: adaptoonni kaffaltii turtii agarsiisaa jiru (5000ms).',
      modeLabel: 'Haala',
      languagesLabel: 'Afaanota',
      hmacLabel: 'HMAC Webhook',
      configured: 'Qindaa’eera',
      missing: 'Hin jiru',
      healthy: 'Fayyaa',
      degraded: 'Hir’ate',
      liveMode: 'Kallattii',
      simulatedMode: 'Fakkeessaa',
      allSmoothTitle: 'Adaptoonni Gateway sirnaan hojjechaa jiru',
      allSmoothSubtitle: 'Adaptoonni kaffaltii, teelee fi kuusdeetaa hundi fayyaa fi qophii dha.',
      degradedSmoothTitle: 'Turtii Gateway mul’ateera',
      degradedSmoothSubtitle: 'Adaptoonni tokko ykn isaa ol daangaa saffisa idilee darbaniiru.',
      latencyLabel: 'Saffisa',
      checkedLabel: 'Yeroo Qoratame',
      requestsLabel: 'Gaaffiiwwan',
      succeededLabel: 'Milkaa’an',
      failedLabel: 'Kufan',
      successRateLabel: 'Hanga Milkaa’inaa',
      trafficTitle: 'Chaartii Gaaffii Sa’aatii 12',
      gatewayCol: 'Gateway',
      statusCol: 'Haala',
      ofWord: 'keessaa',
      runningLiveLabel: 'Kallattiin hojjetan',
      failedRequestsLabel: 'Gaaffiiwwan kufan',
      slowestHintPrefix: 'Kan hunda caalaa ture',
      atWord: 'tti',
      degradedAdaptersHint: 'adaptoonni turtii agarsiisaniiru',
      requestsSuffix: 'gaaffiiwwan',
      mobileMoneyFailHint: 'isaan keessaa kaffaltii moobaayilaan',
      otherSimulatedPrefix: 'Kanneen hafan',
      otherSimulatedSuffix: 'fakkeessaa dha',
      allLiveHint: 'Adaptoonni hundi kallattiin hojjetu',
      requestsPerHourPrefix: 'Gaaffiiwwan sa’aatiitti, guddaan sa’aatii',
      hourLabel: 'Sa’aatii',
      adaptersListTitle: 'Tarree Adaptoota Gateway',
      failureTrendTitle: 'Adeemsa Kufaatii Sa’aatii 12',
      outcomeSplitTitle: 'Qoodama Bu’aa',
      peakLabel: 'Ol’aanaa',
      names: {
        telebirr: 'Telebirr Kaffaltii Moobaayilaa',
        cbe_birr: 'CBE Birr Kaffaltii Moobaayilaa',
        ussd_sms: 'USSD (*842#) fi SMS Afaan Hedduu',
        postgres_cron: 'PostgreSQL 18 Guddaa + Kiroonii Cufa Teessoo',
      },
    },
    accounts: {
      title: 'Herrega Waltajjii',
      subtitle: 'Herrega hunda ilaali, Bulchaa Sirnaa dabali, haala Imalaa fi Konkolaachisaa to’adhu',
      provisionBtn: '+ Bulchaa Sirnaa Dabali',
      searchLabel: 'Herrega Barbaadi',
      searchPlaceholder: 'Maqaa, imeelii, bilbila ykn ID barbaadi...',
      allTopTier: 'Gahee Hunda',
      directoryCaption: 'Tarree Herrega Hunda',
      modalTitle: 'Bulchaa Sirnaa Dabali',
      cancel: 'Haqi',
      createBtn: 'Bulchaa Sirnaa Dabali',
      name: 'Maqaa Guutuu',
      email: 'Imeelii',
      phone: 'Bilbila (+251...)',
      password: 'Jecha Iccitii',
      role: 'Gahee',
      region: 'Naannoo',
      preferredLang: 'Afaan Filatamaa',
      status: 'Haala',
      action: 'Gochoota',
      active: 'Hojii irra',
      suspended: 'Dhorkame',
      locked: 'Cufame',
      activate: 'Kakaasi',
      suspend: 'Dhorki',
      unlock: 'Bani',
      rbacTitle: 'Cuunfaa Eeyyama RBAC Gahee 7',
      failsSuffix: 'kufaatii',
      federalManagerLabel: 'Hogganaa Federaalaa',
      regionalManagerLabel: 'Hogganaa Naannoo',
      updatedActive: 'Herregni milkaa’inaan kakaa’eera.',
      updatedSuspended: 'Herregni milkaa’inaan dhorkameera.',
      unlockedBanner: 'Cufi herregaa banameera.',
    },
    audit: {
      title: 'Galmee Audit (Dubbisuu Qofa)',
      subtitle: 'To’annoo galmee sochii hin jijjiiramne fi ergii CSV/JSON',
      actionLabel: 'Gocha',
      entityLabel: 'Qaama',
      fromLabel: 'Irraa',
      toLabel: 'Hanga',
      filterAction: 'Gochoota barbaadi...',
      filterRole: 'Gahee Raawwataa',
      filterEntity: 'Gosa galmee...',
      allRoles: 'Gahee Hunda',
      applyFilters: 'Calaqqisiisi',
      exportCsv: 'CSV Buusi',
      exportJson: 'JSON Buusi',
      tableCaption: 'Galmee Audit Hin Jijjiiramne',
      colId: 'ID',
      colAction: 'Gocha',
      colEntity: 'Qaama',
      colActorRole: 'Gahee',
      colChannel: 'Karaa',
      colTimestamp: 'Yeroo',
      colDetail: 'Bal’ina',
      loadMore: 'Kan duraa fe’i',
      inspect: 'Bal’ina Ilaali',
      drawerTitle: 'Bal’ina Taatee Audit',
      drawerId: 'ID',
      drawerAction: 'Gocha',
      drawerEntity: 'Qaama',
      drawerActor: 'Raawwataa',
      drawerChannel: 'Karaa',
      drawerTimestamp: 'Yeroo',
      previousValue: 'Gatii Duraa',
      newValue: 'Gatii Haaraa',
      close: 'Cufi',
      noEvents: 'Taateen audit ulaagaa kana guutu hin jiru.',
      filtersTitle: 'Calaqqisiisaa',
      liveUpdates: 'Haaromsuu Kallattii',
      showingPrefix: 'Mul’atan',
      ofWord: 'keessaa',
      entriesSuffix: 'galmeewwan',
      groupEvent: 'Ulaagaa Taatee',
      groupTime: 'Daangaa Yeroo',
      presetAll: 'Hunda',
      presetToday: 'Har’a',
      preset7d: '7d',
      preset30d: '30d',
      resetBtn: 'Deebisi',
      activeWord: 'banaa',
      clearWord: 'Haqi',
      allStatuses: 'Haala Hunda',
      searchServicesPlaceholder: 'Tajaajila, faayila ykn ergaa barbaadi...',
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
      subtitle: 'Safartuu yeroo, daangaa nageenyaa, qabduuwwan fi tursiisa galmee',
      saveBtn: 'Qindaa’ina Olkaa’i',
      saving: 'Olkaa’aa jira...',
      resetBtn: 'Gara Durii Deebisi',
      unsavedBadge: 'Jijjiirama hin olkaa’amne',
      savedBanner: 'Qindaa’inni haaromfameera; AuditLog keessatti galmaa’eera.',
      lockTtl: 'Yeroo Cufa Teessoo (daqiiqaa)',
      sweepInterval: 'Gidduu Qulqulleessaa (sekondii)',
      maxAttempts: 'Daangaa Yaalii Seensaa',
      lockoutMinutes: 'Yeroo Dhorkaa (daqiiqaa)',
      ussdCode: 'Koodii USSD',
      maintenanceMode: 'Haala Suphaa',
      readOnlyNote: 'Daataan imalaa, kaffaltii fi gatii herrega Developer tiif dubbisuu qofa.',
      updatedLabel: 'Haaromfame',
      secBooking: 'Sirna Qabsiisa & Cufa Teessoo',
      secBookingSub: 'Yeroo qabannaa teessoo, qulqulleessaa fi webhook kaffaltii',
      secSecurity: 'Mirkaneessaa & Nageenya API',
      secSecuritySub: 'Dhorkaa seensaa, yeroo token, daangaa gaaffii fi CORS',
      secTelecom: 'Telekom, Ergaa fi Qabduuwwan',
      secTelecomSub: 'USSD/SMS, afaan duraa fi qabduuwwan hojii',
      secObservability: 'Tursiisa Galmee & Hordoffii',
      secObservabilitySub: 'Guyyoota tursiisa audit/log fi akeekkachiisa turtii',
      maxHolds: 'Qabannaa Teessoo Guddaa / Imalaa',
      webhookGrace: 'Yeroo Eeggannaa Webhook (sekondii)',
      jwtTtl: 'Yeroo JWT Access Token (daqiiqaa)',
      apiRateLimit: 'Daangaa API (gaaffii / daqiiqaa)',
      authRateLimit: 'Daangaa Seensaa (gaaffii / daqiiqaa 15)',
      corsOrigins: 'CORS Origins Hayyamaman',
      addOriginBtn: 'Dabali',
      corsInvalidHint: 'Origin sirrii http:// ykn https:// tiin jalqabu (ykn *) galchi.',
      corsEmptyHint: 'Origins hayyamaman hin qindaa’an.',
      removeOriginLabel: 'Origin haqi',
      defaultLang: 'Afaan Sirnaa Duraa',
      gatewayMode: 'Haala Gateway Kaffaltii',
      smsRetries: 'Baay’ina Irra Deebii SMS',
      auditRetention: 'Tursiisa AuditLog (guyyoota)',
      logRetention: 'Tursiisa Galmee Tajaajilaa (guyyoota)',
      metricsInterval: 'Gidduu Haaromsuu Telemeetirii (sekondii)',
      slowQueryMs: 'Daangaa Turtii Query (ms)',
      maintenanceDesc: 'Beeksisa haala suphaa portaloota hunda irratti agarsiisi',
      allowWalkIn: 'Gurgurtaa Kallattii Hayyami',
      allowWalkInDesc: 'Opareetaroonni buufataa tikeettii kallattiin akka gurguran hayyami',
      enforceHmac: 'Mallattoo HMAC Webhook Dirqisiisi',
      enforceHmacDesc: 'Waamicha kaffaltii mallattoo hin qabne kuffisi',
      verboseLogging: 'Galmee Gaaffii Bal’aa',
      verboseLoggingDesc: 'Odeeffannoo gaaffii galmee developer keessatti galmeessi',
      simulatedOpt: 'Fakkeessaa (Sandbox)',
      liveOpt: 'Kallattii (Production)',
      extPersistHint: 'Qindaa’inoonni hundi backend irratti olkaa’amanii AuditLog keessatti galmaa’u.',
    },
    roles: {
      DEVELOPER: 'Bulchaa Sirnaa',
      FEDERAL_MANAGER: 'Hogganaa Federaalaa',
      REGIONAL_MANAGER: 'Hogganaa Naannoo',
      STATION_MANAGER: 'Hogganaa Buufataa',
      STATION_OPERATOR: 'Opareetara Buufataa',
      DRIVER: 'Konkolaachisaa',
      PASSENGER: 'Imalaa',
      SYSTEM: 'Sirna',
      USSD_GUEST: 'Keessummaa USSD',
    },
    auditActions: {
      ACCOUNT_LOCKOUT_CLEARED: 'Cufi Herregaa Banameera',
      ACCOUNT_STATUS_TOGGLED: 'Haalli Herregaa Jijjiirameera',
      APPROVE_DEPARTURE: 'Ka’umsi Mirkanaa’eera',
      CORRIDOR_CAPACITY_REVIEWED: 'Dandeettiin Daandii Ilaalameera',
      DEMAND_SPLIT_CHECKED: 'Qoodamiinsi Fedhii Qoratameera',
      DEVELOPER_BACKUP_CREATED: 'Kuusaan Eeggannoo Uumameera',
      DEVELOPER_BACKUP_DELETED: 'Kuusaan Eeggannoo Haqameera',
      DEVELOPER_BACKUP_RESTORED: 'Kuusaan Eeggannoo Deebi’eera',
      DEVELOPER_CONFIG_UPDATED: 'Qindaa’inni Haaromfameera',
      DEVELOPER_LOGGED_IN: 'Bulchaan Sirnaa Seeneera',
      DEVELOPER_OPERATIONAL_API_PAUSED: 'API Hojii Turfameera',
      DEVELOPER_OPERATIONAL_API_RESUMED: 'API Hojii Itti Fufeera',
      DEVELOPER_SEAT_LOCK_SWEEP_TRIGGERED: 'Qulqullinni Cufa Teessoo Jalqabameera',
      DEVELOPER_SERVICE_STARTED: 'Tajaajilli Jalqabameera',
      DEVELOPER_SERVICE_STOPPED: 'Tajaajilli Dhaabateera',
      DRIVER_SETTLEMENT_PAID: 'Kaffaltiin Konkolaachisaa Kaffalameera',
      FEDERAL_MANAGER_PROVISIONED: 'Hogganaan Federaalaa Uumameera',
      FLAGGED_DEPARTURE_REVIEWED: 'Ka’umsi Mallatteeffame Ilaalameera',
      OPERATOR_SHIFT_ASSIGNED: 'Dabareen Opareetaraa Ramadameera',
      PASSENGER_LOGGED_IN: 'Imalaan Seeneera',
      PASSENGER_LOGIN_FAILED: 'Seensi Imalaa Kufeera',
      PASSENGER_REGISTERED: 'Imalaan Galmaa’eera',
      PAYMENT_CONFIRMED: 'Kaffaltiin Mirkanaa’eera',
      PAYMENT_INITIATED: 'Kaffaltiin Jalqabameera',
      PAYMENT_LATE_REFUND_PENDING: 'Deebiin Ture Eegamaa Jira',
      PAYMENT_METHOD_BLOCKED: 'Malli Kaffaltii Dhorkameera',
      REGIONAL_MANAGER_PROVISIONED: 'Hogganaan Naannoo Uumameera',
      REGIONAL_STATION_AUDITED: 'Buufanni Naannoo Qoratameera',
      REJECT_DEPARTURE: 'Ka’umsi Kufameera',
      RESERVATION_CONFIRMED: 'Qabannaan Teessoo Mirkanaa’eera',
      RESERVATION_EXPIRED: 'Yeroon Qabannaa Darbeera',
      RESERVATION_HELD: 'Teessoon Qabameera',
      RESERVATION_RELEASED: 'Teessoon Gadhiifameera',
      ROUTE_CORRIDOR_VERIFIED: 'Daandiin Mirkanaa’eera',
      STATION_MANAGER_PROVISIONED: 'Hogganaan Buufataa Uumameera',
      TRIP_ANNOUNCED: 'Imalli Labsameera',
      TRIP_ARRIVED: 'Imalli Gaheera',
      TRIP_DELAY_RECORDED: 'Turtiin Imalaa Galmaa’eera',
      TRIP_DEPARTED: 'Imalli Ka’eera',
      TRIP_REQUEST_CREATED: 'Gaaffiin Imalaa Uumameera',
      UPDATE_OFFICIAL_FARE: 'Gatiin Sirnaa Haaromfameera',
      WALKIN_RESERVATION_CREATED: 'Qabannaan Kallattii Uumameera',
    },
    auditEntities: {
      Approval: 'Mirkaneessa',
      Backup: 'Kuusaa Eeggannoo',
      Developer: 'Bulchaa Sirnaa',
      DriverSettlement: 'Kaffaltii Konkolaachisaa',
      FederalManager: 'Hogganaa Federaalaa',
      Job: 'Hojii',
      Passenger: 'Imalaa',
      Payment: 'Kaffaltii',
      RegionalManager: 'Hogganaa Naannoo',
      Reservation: 'Qabannaa Teessoo',
      Route: 'Daandii',
      Service: 'Tajaajila',
      Station: 'Buufata',
      StationManager: 'Hogganaa Buufataa',
      StationOperator: 'Opareetara Buufataa',
      SystemConfig: 'Qindaa’ina Sirnaa',
      Trip: 'Imala',
      TripRequest: 'Gaaffii Imalaa',
    },
    auditChannels: {
      Mobile: 'Moobaayilaa',
      USSD: 'USSD',
      WalkIn: 'Kallattii',
      Web: 'Weebii',
      Webhook: 'Webhook',
      SystemCron: 'Kiroonii Sirnaa',
    },
    regions: {
      NATIONAL: 'Biyyoolessaa (Ministeera Loojistiksii)',
      AA: 'Finfinnee',
      AM: 'Amaaraa',
      DD: 'Dirree Dhawaa',
      OR: 'Oromiyaa',
      SD: 'Sidaamaa',
      SE: 'Itoophiyaa Kibbaa',
      SM: 'Somaalee',
      TG: 'Tigraay',
    },
    names: {
      'Lemi Gobena': 'Lemi Gobena',
      'Safar Dev Admin': 'Bulchaa Developer Safar',
      'Dr. Solomon Mengistu': 'Dr. Solomoon Mangistuu',
      'W/ro Mekdes Tadesse': 'Adde Maqdas Taaddasaa',
      'AA Regional Manager': 'Hogganaa Naannoo Finfinnee',
      'Berhane Gebru': 'Birhaanee Gabruu',
      'Chaltu Lemma': 'Caaltuu Lammaa',
      'Dagnachew Wotango': 'Daanyachew Wotaangoo',
      'Halima Yusuf': 'Haliimaa Yuusuf',
      'Tewodros Ayele': 'Teewodroos Ayyalaa',
    },
  },
};
