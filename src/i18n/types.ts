export type Locale = "en" | "id";

export interface CaseStudyChapter {
  id: "overview" | "challenge" | "approach" | "involvement" | "stack";
  label: string;
  heading: string;
  body: string;
  note?: string;
}

export interface Dictionary {
  locale: Locale;
  htmlLang: string;
  ogLocale: string;
  meta: {
    homeTitle: string;
    homeDescription: string;
    projectTitle: string;
    projectDescription: string;
    notFoundTitle: string;
  };
  nav: {
    home: string;
    work: string;
    about: string;
    toolkit: string;
    contact: string;
    easterEgg: string;
    skip: string;
    themeToggle: string;
    themeToLight: string;
    themeToDark: string;
    languageLabel: string;
    menuOpen: string;
    menuClose: string;
    primaryNavLabel: string;
  };
  hero: {
    nameWord: string;
    intro: string;
    primaryCta: string;
    dragHint: string;
    draggableRoleDesc: string;
    dragKeyboardHelp: string;
    dragMovedAnnouncement: string;
    dragResetAnnouncement: string;
    resetDeskLabel: string;
    portraitSlotLabel: string;
    portraitAria: string;
    outdoorsLabel: string;
    outdoorsAria: string;
    workPrintTitle: string;
    workPrintCaption: string;
    workPrintAria: string;
    atmosPrintTitle: string;
    atmosPrintCaption: string;
    atmosPrintAria: string;
    noteCopy: string;
    noteAria: string;
    clockCity: string;
    clockAria: string;
    marqueeItems: string[];
    marqueePause: string;
    marqueePlay: string;
    marqueePauseAria: string;
    marqueePlayAria: string;
  };
  work: {
    index: string;
    heading: string;
    featuredTag: string;
    projectName: string;
    summary: string;
    sandboxNote: string;
    readCaseStudy: string;
    devMainLabel: string;
    devMainCaption: string;
    devMobileLabel: string;
    devMobileCaption: string;
    previewLabel: string;
    previewDesktop: string;
    previewMobile: string;
    openLightbox: string;
    moreOnGithub: string;
    roleLabel: string;
    roleValue: string;
    typeLabel: string;
    typeValue: string;
    yearLabel: string;
    yearValue: string;
    chaptersLabel: string;
    chapters: CaseStudyChapter[];
    stackItems: string[];
  };
  caseStudy: {
    backToWork: string;
    kicker: string;
    title: string;
    subtitle: string;
    metaLabels: {
      role: string;
      type: string;
      institution: string;
      year: string;
      payment: string;
    };
    metaValues: {
      role: string;
      type: string;
      institution: string;
      year: string;
      payment: string;
    };
    learningHeading: string;
    learningBody: string;
    aiHeading: string;
    aiBody: string;
    stackHeading: string;
    stackDisclaimer: string;
    galleryHeading: string;
    galleryNote: string;
    gallerySlots: { label: string; description: string }[];
    nextCta: string;
  };
  about: {
    index: string;
    heading: string;
    body1: string;
    body2: string;
    portraitSlotLabel: string;
    portraitSlotCaption: string;
    journeyHeading: string;
    resumeHeading: string;
    resumeView: string;
    resumeDownload: string;
    viewCertificate: string;
    certificateIssuedLabel: string;
    credentialsHeading: string;
    notesHeading: string;
    notes: { question: string; answer: string }[];
  };
  toolkit: {
    heading: string;
    intro: string;
    filterLabel: string;
    tabs: {
      all: string;
      build: string;
      tools: string;
      ai: string;
      exploring: string;
    };
    groups: {
      languages: string;
      frameworks: string;
      databases: string;
      devTools: string;
      designDocs: string;
      testing: string;
      buildDeploy: string;
      aiAssisted: string;
      exploring: string;
    };
    exploringNote: string;
  };
  github: {
    label: string;
    heading: string;
    contributionsLabel: string;
    recentCommitsHeading: string;
    recentReposHeading: string;
    viewProfile: string;
    lastSyncedLabel: string;
    loadingText: string;
    emptyText: string;
    unavailableText: string;
    rateLimitedText: string;
    staleNote: string;
    noDescription: string;
    daySingular: string;
    dayPlural: string;
    lessLabel: string;
    moreLabel: string;
  };
  beyond: {
    index: string;
    heading: string;
    intro: string;
    prototypeBanner: string;
    music: {
      title: string;
      caption: string;
      listeningLabel: string;
      listenCta: string;
      playLabel: string;
      pauseLabel: string;
      loadingLabel: string;
      unavailableLabel: string;
      fallbackLabel: string;
      closeEmbed: string;
      embedLabel: string;
      slotLabel: string;
      slotDetail: string;
    };
    fitness: {
      title: string;
      caption: string;
      slotLabel: string;
      slotDetail: string;
    };
    nature: {
      title: string;
      caption: string;
      slotLabel: string;
      slotDetail: string;
    };
    setup: {
      label: string;
      heading: string;
      sceneAria: string;
      selectHint: string;
      selectHintTouch: string;
      selectedLabel: string;
      clearSelection: string;
      affiliateDisclosure: string;
      openLinkAria: string;
    };
  };
  contact: {
    index: string;
    heading: string;
    body: string;
    clockLabel: string;
    emailPreviewNote: string;
    copyEmailLabel: string;
    emailCopiedLabel: string;
    copyFailedLabel: string;
    linksHeading: string;
    openInNewTab: string;
    unverifiedTag: string;
    prototypeEmailTag: string;
    updatedLabel: string;
    backToTop: string;
    footerNote: string;
  };
  lightbox: {
    dialogLabel: string;
    close: string;
    prev: string;
    next: string;
    swipeHint: string;
    placeholderTag: string;
    placeholderNote: string;
    openItem: string;
  };
  notFound: {
    heading: string;
    body: string;
    returnHome: string;
  };
}
