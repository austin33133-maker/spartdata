import type { HomeTab } from "../types";

export type LocaleCode =
  | "en"
  | "ja"
  | "es"
  | "zh-CN"
  | "zh-TW"
  | "ko"
  | "fr"
  | "de"
  | "pt-BR"
  | "ru"
  | "it";

export interface LocaleMeta {
  code: LocaleCode;
  label: string;
  nativeName: string;
  htmlLang: string;
}

export interface Translation {
  brand: {
    name: string;
    product: string;
    tagline: string;
    headline: string;
    subhead: string;
  };
  nav: {
    home: string;
    create: string;
    imageGen: string;
    videoGen: string;
    webui: string;
    comfyui: string;
    trainLora: string;
    aiApps: string;
    assets: string;
    profile: string;
    creator: string;
    publish: string;
    tutorial: string;
    api: string;
    openStudio: string;
    search: string;
    invite: string;
    pricing: string;
    member: string;
    login: string;
    register: string;
    language: string;
  };
  adminNav: {
    section: string;
    cockpit: string;
    console: string;
    gateway: string;
    users: string;
    settings: string;
    tokens: string;
    usage: string;
    topup: string;
  };
  auth: {
    heroTitle: string;
    heroSub: string;
    perkDaily: string;
    perkModels: string;
    perkStorage: string;
    perkApi: string;
    loginTitle: string;
    registerTitle: string;
    loginSub: string;
    registerSub: string;
    line: string;
    google: string;
    apple: string;
    yahoo: string;
    github: string;
    or: string;
    username: string;
    loginIdentifier: string;
    email: string;
    password: string;
    submitLogin: string;
    submitRegister: string;
    noAccount: string;
    hasAccount: string;
    switchRegister: string;
    switchLogin: string;
    verificationCode: string;
    sendCode: string;
    codeSent: string;
    resendIn: string;
    registerSubVerify: string;
  };
  search: {
    hotTags: string;
    hotActivities: string;
    hotApps: string;
  };
  promo: {
    banner: string;
    modalBadge: string;
    modalTitle: string;
    modalSub: string;
    modalCta: string;
    modalLater: string;
    modalBullets: string[];
    modalHighlights?: string[];
  };
  assist?: {
    openLabel: string;
    agentTab: string;
    supportTab: string;
    feedbackTab: string;
    agentHint: string;
    openCanvas: string;
    askAgent: string;
    supportGreeting: string;
    supportPlaceholder: string;
    supportSend: string;
    supportEscalate: string;
    feedbackTitle: string;
    feedbackLead: string;
    feedbackPlaceholder: string;
    feedbackSubmit: string;
    feedbackThanks: string;
    feedbackImportant: string;
  };
  benefits: {
    images: string;
    videos: string;
    storage: string;
    models: string;
  };
  exitIntent: {
    title: string;
    subtitle: string;
    cta: string;
    later: string;
  };
  welcome: {
    badge: string;
    title: string;
    subtitle: string;
    cta: string;
    later: string;
  };
  newcomer: {
    title: string;
    claimed: string;
    dailyTitle: string;
    remaining: string;
    nextClaim: string;
    useNow: string;
    loraTitle: string;
    loraRemaining: string;
    loraReset: string;
    memberModels: string;
    storageTitle: string;
    forever: string;
  };
  home: {
    modelsLabel: string;
    modelsTitle: string;
    toolkit: string;
    toolkitSub: string;
    tabs: Record<HomeTab, string>;
    sortRecommend: string;
    sortNew: string;
    sortHot: string;
    filter: string;
    empty: string;
    promptPlaceholder: string;
    promptModes: { image: string; video: string; avatar: string; motion: string };
    greetingSuffix?: string;
    openAgent?: string;
  };
  hero: {
    welcomeBadge: string;
    welcomeTitle: string;
    welcomeSub: string;
    inviteBadge: string;
    inviteTitle: string;
    inviteSub: string;
    inviteCta: string;
    videoBadge: string;
    videoTitle: string;
    videoSub: string;
    videoCta: string;
    studioTitle: string;
    studioSub: string;
    studioCta: string;
    apiTitle: string;
    apiSub: string;
    apiCta: string;
    toolkitTitle: string;
  };
  daily: {
    title: string;
    day: string;
    models: string;
    storage: string;
    cta: string;
    signupBonus: string;
  };
  inspire: {
    remix: string;
    showParams: string;
    hideParams: string;
    prompt: string;
    model: string;
    size: string;
    themeSwitch: string;
    customTheme: string;
    sendToAgent: string;
  };
  showcase: {
    badge: string;
    headline: string;
    subhead: string;
    cta: string;
    more: string;
    model: string;
    cost: string;
  };
  trust: {
    timeValue: string;
    timeLabel: string;
    resolutionValue: string;
    resolutionLabel: string;
    worksValue: string;
    worksLabel: string;
    ecLabel: string;
    categories: string[];
  };
  pricingCompare: {
    title: string;
    subtitle: string;
    colMethod: string;
    colCost: string;
    colTime: string;
    rowOutsource: { method: string; cost: string; time: string };
    rowFreelance: { method: string; cost: string; time: string };
    rowSpart: { method: string; cost: string; time: string };
    spartBadge: string;
  };
  freeTrial: {
    headline: string;
    sub: string;
    cta: string;
    noCard: string;
  };
  planQuotes: {
    creator: string;
    pro: string;
    studio: string;
  };
  demoCatalog: {
    prefix: string;
    demoLabel: string;
    middle: string;
    liveLabel: string;
    suffix: string;
    login: string;
  };
  socialProof: {
    eyebrow: string;
    title: string;
    subtitle: string;
    platformsLabel: string;
    note: string;
  };
  campaign: {
    text: string;
    memberText: string;
    ends: string;
    hot: string;
  };
  sale: {
    offPct: string;
    firstMonth: string;
    bonusQuota: string;
    globalLaunch: string;
    hot: string;
    newTag: string;
    popular: string;
    limited: string;
    videoDiscount: string;
  };
  card: {
    featured: string;
    pick: string;
    useWebui: string;
    useModel: string;
    useTemplate: string;
    useEffect: string;
    useApp: string;
    runWorkflow: string;
    downloads: string;
  };
  creation: {
    imageTitle: string;
    videoTitle: string;
    avatarTitle: string;
    motionTitle: string;
    subtitle: string;
    selectModel: string;
    styleModel: string;
    generate: string;
    generating: string;
    sameStyle: string;
    seeMore: string;
    speaking: string;
    actionDesc: string;
    role: string;
    voice: string;
    character: string;
    action: string;
    uploadVideo: string;
    uploadImage: string;
    uploadAudio: string;
    costPt: string;
    videoSettings: string;
    aspectRatio: string;
    quality: string;
    duration: string;
    audio: string;
    on: string;
    off: string;
    comingSoon: string;
    feedEmpty: string;
    exploreVideo: string;
    queueRunning: string;
    scrollToBottom: string;
    creditsReminderTitle: string;
    creditsReminderSub: string;
    creditsReminderCta: string;
    regenerate: string;
    reedit: string;
    chatTitle: string;
    textVideoTitle: string;
    mediaModeChat: string;
    mediaModeVideo: string;
    chatModelsLabel: string;
    chatPlaceholder: string;
    chatEmpty: string;
    chatSend: string;
    chatClear: string;
    avatarDesc: string;
    avatarOpenStudio: string;
  };
  apps: {
    imageProcessing: string;
    commerce: string;
    upscale: string;
    upscaleDesc: string;
    removeBg: string;
    removeBgDesc: string;
    inpaint: string;
    inpaintDesc: string;
    expand: string;
    expandDesc: string;
    lineart: string;
    lineartDesc: string;
    swapBg: string;
    swapBgDesc: string;
    productRefine: string;
    productRefineDesc: string;
    uploadHint: string;
    uploadRequired: string;
    promptRequired: string;
    scale: string;
    inpaintPlaceholder: string;
    generate: string;
    costPt: string;
    history: string;
    filterAll: string;
    filterImage: string;
    emptyHistory: string;
    comingSoon: string;
    failed: string;
    pendingMapping: string;
  };
  modelInfo: {
    notFound: string;
    backHome: string;
    baseModel: string;
    triggerWords: string;
    usageTitle: string;
    samples: string;
  };
  asset: {
    empty: string;
    emptyHint: string;
    loginCta: string;
    favorites: string;
    typeAll: string;
    typeImage: string;
    typeVideo: string;
    startDate: string;
    endDate: string;
    pageTitle: string;
    tabHistory: string;
    tabFavorites: string;
    viewAll: string;
    unifiedHint: string;
    unifiedHintDismiss: string;
  };
  compose: {
    refTitle: string;
    refDisclaimer: string;
    tabRecommend: string;
    tabRecent: string;
    tabAssets: string;
    upload: string;
    confirm: string;
    cancel: string;
    selectedCount: string;
    refLabel: string;
    startFrame: string;
    endFrame: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    saleHeadline: string;
    balance: string;
    recommend: string;
    current: string;
    subscribe: string;
    contact: string;
    perDay: string;
    savePct: string;
    was: string;
    usageTitle: string;
    usageSub: string;
    apiTitle: string;
    apiSub: string;
    apiCta: string;
    footer: string;
    topup: string;
    refreshBalance: string;
    usageLog: string;
    billingNote: string;
    cols: { action: string; pt: string; usd: string };
  };
  filters: {
    all: string;
    models: string[];
    videoEffects: string[];
    inspire: string[];
    workflows: string[];
  };
  common: { loading: string };
  ui: {
    emptyFeedTitle: string;
    emptyFeedDesc: string;
    emptyWorksTitle: string;
    emptyWorksDesc: string;
    emptyWorksCta: string;
    loadMore: string;
    loadingFeed: string;
    genFailed: string;
    genFailedHint: string;
    retry: string;
    assetDeleted: string;
    undo: string;
  };
  agent: {
    greetingSuffix: string;
    composePlaceholder: string;
    skillPillsAria: string;
    welcomeBody: string;
    welcomeHint: string;
    pendingBody: string;
    startConfig: string;
    introLogo: string;
    introImage: string;
    introVideo: string;
    generating: string;
    generatingModel: string;
    variantWordmark: string;
    variantEmblem: string;
    variantIcon: string;
    confirmTitle: string;
    confirmDesc: string;
    confirmPrev: string;
    confirmOk: string;
    autoDecide: string;
    next: string;
    confirmStep: string;
    recommended: string;
    customTrigger: string;
    customPlaceholder: string;
    stepTitle: string;
    prev: string;
    logoExpertTitle: string;
    imageExpertTitle: string;
    videoExpertTitle: string;
    send: string;
    skillsLabel: string;
    chatAria: string;
  };
  composeModes: {
    agent: string;
    image: string;
    video: string;
    text: string;
    avatar: string;
  };
  agentCanvas: {
    historyTitle: string;
    newChat: string;
    historyEmpty: string;
    deleteChat: string;
    modeImage: string;
    modeVideo: string;
    skillsTagline: string;
    textLayerHint: string;
    textToolLabel: string;
    selectToolLabel: string;
    handToolLabel: string;
    uploadToolLabel: string;
  };
  skillsPage: {
    badge: string;
    title: string;
    subhead: string;
    cta: string;
  };
}
