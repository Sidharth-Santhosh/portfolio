/*=============== SHOW & CLOSE MOBILE MENU ===============*/
const navMenu = document.getElementById('nav-menu'),
   navToggle = document.getElementById('nav-toggle'),
   navClose = document.getElementById('nav-close');

const openMenu = () => {
   if (!navMenu) return;
   navMenu.classList.add('show-menu');
   if (navToggle) navToggle.setAttribute('aria-expanded', 'true');
};

const closeMenu = () => {
   if (!navMenu) return;
   navMenu.classList.remove('show-menu');
   if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
};

if (navToggle) navToggle.addEventListener('click', openMenu);
if (navClose) navClose.addEventListener('click', closeMenu);

document.querySelectorAll('.nav__link, .nav__contact').forEach((link) => {
   link.addEventListener('click', closeMenu);
});

/*=============== HOME TYPED JS ===============*/
const typedTarget = document.getElementById('home-typed');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typedTarget && typeof Typed !== 'undefined' && !prefersReducedMotion) {
   typedTarget.textContent = '';
   new Typed('#home-typed', {
      strings: [
         'Full-Stack Developer',
         'Software Developer',
         'Web Developer'
      ],
      typeSpeed: 48,
      backSpeed: 28,
      backDelay: 2000,
      loop: true,
      smartBackspace: false
   });
}

/*=============== DELEGATED MOUSE SPOTLIGHT (ZERO PER-CARD LISTENERS) ===============*/
if (!prefersReducedMotion) {
   let activeCard = null;
   let activeRect = null;
   let pointerRaf = 0;
   let lastPointerX = 0;
   let lastPointerY = 0;

   document.addEventListener('pointerover', (event) => {
      if (event.pointerType === 'touch') return;
      const card = event.target.closest('.spotlight-card');
      if (card && card !== activeCard) {
         activeCard = card;
         activeRect = card.getBoundingClientRect();
      }
   });

   document.addEventListener('pointerout', (event) => {
      if (activeCard && event.relatedTarget && !activeCard.contains(event.relatedTarget)) {
         activeCard = null;
         activeRect = null;
      }
   });

   document.addEventListener('pointermove', (event) => {
      if (!activeCard || !activeRect || event.pointerType === 'touch') return;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      if (pointerRaf) return;
      pointerRaf = requestAnimationFrame(() => {
         pointerRaf = 0;
         if (!activeCard || !activeRect) return;
         activeCard.style.setProperty('--mouse-x', `${lastPointerX - activeRect.left}px`);
         activeCard.style.setProperty('--mouse-y', `${lastPointerY - activeRect.top}px`);
      });
   }, { passive: true });
}

/*=============== HERO DEV CARD TABS ===============*/
const devTabs = document.querySelectorAll('.dev-tab');
const devPanels = document.querySelectorAll('.dev-panel');

devTabs.forEach((tab) => {
   tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      devTabs.forEach((item) => {
         const isSelected = item === tab;
         item.classList.toggle('is-active', isSelected);
         item.setAttribute('aria-selected', String(isSelected));
      });
      devPanels.forEach((panel) => {
         const isMatch = panel.dataset.panel === target;
         panel.classList.toggle('is-active', isMatch);
         panel.hidden = !isMatch;
      });
   });
});

/*=============== LIVE GITHUB API INTEGRATION ===============*/
const GITHUB_USER = 'Sidharth-Santhosh';
const ghAvatarImg = document.getElementById('hero-github-avatar');
const ghAvatarFallback = document.getElementById('hero-avatar-fallback');
const quickGhMeta = document.getElementById('quick-gh-meta');
const ghLiveSummary = document.getElementById('gh-live-summary');
const ghReposGrid = document.getElementById('gh-repos-grid');

const isSafeHttpUrl = (value) => {
   if (typeof value !== 'string' || !value.trim()) return false;
   try {
      const parsed = new URL(value, window.location.origin);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
   } catch {
      return false;
   }
};

const renderGitHubData = (user, repos) => {
   if (user && isSafeHttpUrl(user.avatar_url) && ghAvatarImg) {
      ghAvatarImg.addEventListener('load', () => {
         ghAvatarImg.hidden = false;
         if (ghAvatarFallback) ghAvatarFallback.hidden = true;
      }, { once: true });
      ghAvatarImg.addEventListener('error', () => {
         ghAvatarImg.hidden = true;
         if (ghAvatarFallback) ghAvatarFallback.hidden = false;
      }, { once: true });
      ghAvatarImg.src = user.avatar_url;
   }

   if (user && typeof user.public_repos === 'number' && quickGhMeta) {
      quickGhMeta.textContent = `${user.public_repos} Public Repositories`;
   }

   if (ghLiveSummary) {
      if (user) {
         const grid = document.createElement('div');
         grid.className = 'gh-stat-grid';
         const stats = [
            { label: 'Public Repos', value: String(user.public_repos ?? 0), isHandle: false },
            { label: 'Followers', value: String(user.followers ?? 0), isHandle: false },
            { label: 'Following', value: String(user.following ?? 0), isHandle: false },
            { label: 'Handle', value: `@${user.login || GITHUB_USER}`, isHandle: true }
         ];
         stats.forEach(({ label, value, isHandle }) => {
            const box = document.createElement('div');
            box.className = isHandle ? 'gh-stat-box gh-stat-box--handle' : 'gh-stat-box';
            const span = document.createElement('span');
            span.className = 'mono';
            span.textContent = label;
            const strong = document.createElement('strong');
            strong.textContent = value;
            box.append(span, strong);
            grid.appendChild(box);
         });
         ghLiveSummary.replaceChildren(grid);
      } else {
         const offlineMsg = document.createElement('p');
         offlineMsg.className = 'gh-live-loading mono';
         offlineMsg.textContent = 'GitHub live stats unavailable offline. Visit github.com/Sidharth-Santhosh.';
         ghLiveSummary.replaceChildren(offlineMsg);
      }
   }

   if (ghReposGrid) {
      if (Array.isArray(repos) && repos.length > 0) {
         const frag = document.createDocumentFragment();
         repos.slice(0, 6).forEach((repo) => {
            const card = document.createElement('a');
            card.href = isSafeHttpUrl(repo.html_url) ? repo.html_url : `https://github.com/${GITHUB_USER}`;
            card.target = '_blank';
            card.rel = 'noopener noreferrer';
            card.className = 'gh-repo-card';

            const top = document.createElement('div');
            top.className = 'gh-repo-card__top';
            const title = document.createElement('span');
            title.className = 'gh-repo-card__name';
            title.textContent = repo.name || 'Repository';
            const icon = document.createElement('i');
            icon.className = 'ri-arrow-right-up-line';
            icon.setAttribute('aria-hidden', 'true');
            top.append(title, icon);

            const desc = document.createElement('p');
            desc.className = 'gh-repo-card__desc';
            desc.textContent = repo.description || 'Repository on GitHub';

            const meta = document.createElement('div');
            meta.className = 'gh-repo-card__meta mono';
            const lang = document.createElement('span');
            lang.textContent = repo.language || 'Code';
            const stars = document.createElement('span');
            stars.textContent = `★ ${repo.stargazers_count ?? 0}`;
            meta.append(lang, stars);

            card.append(top, desc, meta);
            frag.appendChild(card);
         });
         ghReposGrid.replaceChildren(frag);
      } else {
         const emptyStatus = document.createElement('p');
         emptyStatus.className = 'gh-feed__status mono';
         emptyStatus.textContent = 'Live GitHub repositories will load here when online.';
         ghReposGrid.replaceChildren(emptyStatus);
      }
   }
};

const fetchGitHubData = async (cacheKey) => {
   try {
      const [userRes, reposRes] = await Promise.all([
         fetch(`https://api.github.com/users/${GITHUB_USER}`),
         fetch(`https://api.github.com/users/${GITHUB_USER}/repos?type=owner&sort=pushed&per_page=6`)
      ]);

      const user = userRes.ok ? await userRes.json() : null;
      const repos = reposRes.ok ? await reposRes.json() : [];

      if (user) {
         sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), user, repos }));
      }
      renderGitHubData(user, repos);
   } catch {
      renderGitHubData(null, []);
   }
};

const loadGitHubLive = () => {
   const cacheKey = 'gh_live_cache_v1';
   try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
         const parsed = JSON.parse(cached);
         if (Date.now() - parsed.ts < 30 * 60 * 1000) {
            renderGitHubData(parsed.user, parsed.repos);
            return;
         }
      }
   } catch {
      // Ignore storage access restrictions
   }

   const scheduleFetch = () => {
      if ('requestIdleCallback' in window) {
         requestIdleCallback(() => fetchGitHubData(cacheKey), { timeout: 1500 });
      } else {
         setTimeout(() => fetchGitHubData(cacheKey), 50);
      }
   };

   if (document.readyState === 'complete') {
      scheduleFetch();
   } else {
      window.addEventListener('load', scheduleFetch, { once: true });
   }
};

loadGitHubLive();

/*=============== CACHED LAYOUT METRICS + GPU SCROLL + LENIS ===============*/
const rootStyle = document.documentElement.style;
const scrollUpBtn = document.getElementById('scroll-up');
const scrollProgressEl = document.getElementById('scroll-progress');
const sections = document.querySelectorAll('main section[id]');

let maxScroll = 1;
let viewportH = window.innerHeight || 800;
let heroLimit = viewportH * 0.85;
let sectionMetrics = [];
let activeNavLink = document.querySelector('.nav__link.active-link');
let lastHeroScroll = -1;
let lastScrollUpShown = false;

const measureLayout = () => {
   viewportH = window.innerHeight || 800;
   heroLimit = Math.max(viewportH * 0.85, 1);
   maxScroll = Math.max(document.documentElement.scrollHeight - viewportH, 1);

   sectionMetrics = Array.from(sections).map((section) => {
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav__menu a[href="#${id}"]`);
      return {
         top: section.offsetTop - 120,
         bottom: section.offsetTop - 120 + section.offsetHeight,
         link: link && link.classList.contains('nav__link') ? link : null
      };
   });
};

measureLayout();

const updateScrollEffects = (scrollY) => {
   if (scrollProgressEl) {
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
      scrollProgressEl.style.transform = `scaleX(${progress.toFixed(4)})`;
   }

   if (!prefersReducedMotion) {
      // GPU-composited modulo tile offsets for infinite moving red nets
      const gridY = -((scrollY * 0.28) % 54);
      const meshY = -((scrollY * 0.48) % 62.2254);
      rootStyle.setProperty('--grid-y', `${gridY.toFixed(2)}px`);
      rootStyle.setProperty('--mesh-y', `${meshY.toFixed(2)}px`);

      const heroTransition = Math.min(1, Math.max(0, scrollY / heroLimit));
      if (heroTransition !== lastHeroScroll) {
         lastHeroScroll = heroTransition;
         rootStyle.setProperty('--hero-scroll', heroTransition.toFixed(4));
      }
   }

   const showUp = scrollY >= 380;
   if (scrollUpBtn && showUp !== lastScrollUpShown) {
      lastScrollUpShown = showUp;
      scrollUpBtn.classList.toggle('show-scroll', showUp);
   }

   for (let i = 0; i < sectionMetrics.length; i++) {
      const item = sectionMetrics[i];
      if (item.link && scrollY >= item.top && scrollY < item.bottom) {
         if (activeNavLink !== item.link) {
            if (activeNavLink) activeNavLink.classList.remove('active-link');
            item.link.classList.add('active-link');
            activeNavLink = item.link;
         }
         break;
      }
   }
};

let lenis = null;
let wakeLenis = () => {};

if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
   lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false
   });

   lenis.on('scroll', ({ scroll }) => updateScrollEffects(scroll));

   let rafId = 0;
   let idleFrames = 0;

   const stepLenis = (time) => {
      rafId = 0;
      if (document.hidden) return;
      lenis.raf(time);
      idleFrames = lenis.isScrolling ? 0 : idleFrames + 1;
      if (idleFrames < 12) {
         rafId = requestAnimationFrame(stepLenis);
      }
   };

   wakeLenis = () => {
      if (document.hidden) return;
      idleFrames = 0;
      if (!rafId) rafId = requestAnimationFrame(stepLenis);
   };

   ['wheel', 'touchstart', 'touchmove', 'scroll'].forEach((evt) => {
      window.addEventListener(evt, wakeLenis, { passive: true });
   });

   window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
         wakeLenis();
      }
   }, { passive: true });

   document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
         cancelAnimationFrame(rafId);
         rafId = 0;
      } else if (!document.hidden) {
         wakeLenis();
      }
   });

   wakeLenis();
} else {
   let scrollRaf = 0;
   window.addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
         scrollRaf = 0;
         updateScrollEffects(window.scrollY);
      });
   }, { passive: true });
}

let resizeTimer = 0;
window.addEventListener('resize', () => {
   clearTimeout(resizeTimer);
   resizeTimer = setTimeout(() => {
      measureLayout();
      updateScrollEffects(window.scrollY);
      wakeLenis();
   }, 150);
}, { passive: true });

window.addEventListener('load', () => {
   measureLayout();
   updateScrollEffects(window.scrollY);
});

if (document.fonts && document.fonts.ready) {
   document.fonts.ready.then(() => {
      measureLayout();
      updateScrollEffects(window.scrollY);
   });
}

updateScrollEffects(window.scrollY);

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
   anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      closeMenu();

      if (lenis) {
         wakeLenis();
         lenis.scrollTo(targetEl, { offset: -68, duration: 0.95 });
      } else {
         targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
   });
});

/*=============== PROJECT CATEGORY FILTERING ===============*/
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((btn) => {
   btn.addEventListener('click', () => {
      const selectedFilter = btn.dataset.filter;

      filterButtons.forEach((item) => {
         item.classList.remove('is-active');
         item.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      projectCards.forEach((card) => {
         const categories = (card.dataset.category || '').split(' ');
         const shouldShow = selectedFilter === 'all' || categories.includes(selectedFilter);
         card.hidden = !shouldShow;
      });

      requestAnimationFrame(() => {
         measureLayout();
         updateScrollEffects(window.scrollY);
      });
   });
});

/*=============== PROJECT DETAILS MODAL ===============*/
const PROJECTS_DATA = {
   '01': {
      category: 'AI · React · Firebase',
      title: 'Leo AI — AI Chatbot',
      description: 'An interactive AI chatbot built with a React frontend, Firebase Authentication for user sign-in, and the Groq API for fast language model inference.',
      image: 'assets/img/project-2.webp',
      tags: ['React', 'Firebase Authentication', 'Groq API', 'JavaScript'],
      githubUrl: 'https://github.com/Sidharth-Santhosh?tab=repositories',
      demoUrl: ''
   },
   '02': {
      category: 'MERN Stack · Genetic Algorithm',
      title: 'AI-Based Timetable Generator',
      description: 'An automated timetable generation application powered by a Genetic Algorithm on the MERN stack (MongoDB, Express.js, React, Node.js) to build conflict-free schedules.',
      image: 'assets/img/project-3.svg',
      tags: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Genetic Algorithm'],
      githubUrl: 'https://github.com/Sidharth-Santhosh?tab=repositories',
      demoUrl: ''
   },
   '03': {
      category: 'Next.js · TypeScript · Canvas Tool',
      title: 'CERTIGEN — Bulk Certificate Generator',
      description: 'The Bulk Certificate Generator is a web-based tool that automates certificate creation using an Excel file and a template. It allows customization of text (font, size, color, alignment) and generates certificates in bulk, downloadable as ZIP or PDF, saving time and effort.',
      image: 'assets/img/project-4.webp',
      tags: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS', 'Fabric.js', 'XLSX', 'jsPDF', 'JSZip'],
      githubUrl: 'https://github.com/Sidharth-Santhosh/CERTIGEN',
      demoUrl: ''
   },
   '04': {
      category: 'AI · RAG · FastAPI · React',
      title: 'AI Document Search & Chat (RAG)',
      description: 'An AI-powered document assistant built using Retrieval-Augmented Generation (RAG). Upload PDFs, ask questions in natural language, and receive intelligent, context-aware answers with source references using LangChain, FastAPI, React, Groq, and FAISS.',
      image: 'assets/img/project-6.webp',
      tags: ['Python', 'FastAPI', 'React', 'LangChain', 'FAISS', 'Groq AI', 'Firebase Auth'],
      githubUrl: 'https://github.com/Sidharth-Santhosh/AI-Document-Search-Chat-Application-RAG-Based-',
      demoUrl: ''
   },
   '05': {
      category: 'AI · MCP · TypeScript · React',
      title: 'Twiggy Genie — Food Ordering AI over MCP',
      description: 'Twiggy Genie – An AI-powered food ordering platform using MCP that enables natural-language restaurant discovery, personalized recommendations, safe food ordering, smart cart management, and real-time order tracking.',
      image: 'assets/img/project-7.webp',
      tags: ['MCP Server', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Groq AI'],
      githubUrl: 'https://github.com/Sidharth-Santhosh/Twiggy-Genie-order-food-from-any-AI-assistant-over-MCP-India-Open-Hackathon',
      demoUrl: ''
   }
};

const modal = document.getElementById('project-modal'),
   modalImage = document.getElementById('modal-image'),
   modalCategory = document.getElementById('modal-category'),
   modalTitle = document.getElementById('modal-title'),
   modalDesc = document.getElementById('modal-desc'),
   modalTags = document.getElementById('modal-tags'),
   modalGithub = document.getElementById('modal-github'),
   modalDemoNote = document.getElementById('modal-demo-note');

let lastFocusedTrigger = null;

const openProjectModal = (projectId, triggerEl) => {
   const project = PROJECTS_DATA[projectId];
   if (!modal || !project) return;

   lastFocusedTrigger = triggerEl || null;
   modalImage.src = project.image;
   modalImage.alt = `${project.title} preview`;
   modalCategory.textContent = project.category;
   modalTitle.textContent = project.title;
   modalDesc.textContent = project.description;

   const frag = document.createDocumentFragment();
   project.tags.forEach((tag) => {
      const li = document.createElement('li');
      li.textContent = tag;
      frag.appendChild(li);
   });
   modalTags.replaceChildren(frag);

   modalGithub.href = isSafeHttpUrl(project.githubUrl) ? project.githubUrl : `https://github.com/${GITHUB_USER}`;

   if (isSafeHttpUrl(project.demoUrl)) {
      const demoLink = document.createElement('a');
      demoLink.href = project.demoUrl;
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      demoLink.className = 'button button--outline';
      const demoLabel = document.createElement('span');
      demoLabel.textContent = 'Live Demo';
      const demoIcon = document.createElement('i');
      demoIcon.className = 'ri-external-link-line';
      demoIcon.setAttribute('aria-hidden', 'true');
      demoLink.append(demoLabel, demoIcon);
      modalDemoNote.replaceChildren(demoLink);
   } else {
      const infoIcon = document.createElement('i');
      infoIcon.className = 'ri-information-line';
      infoIcon.setAttribute('aria-hidden', 'true');
      const infoText = document.createElement('span');
      infoText.textContent = 'Live demo URL placeholder — add deployed link when hosted';
      modalDemoNote.replaceChildren(infoIcon, infoText);
   }

   modal.hidden = false;
   document.body.classList.add('modal-open');
   if (lenis) lenis.stop();

   const closeBtn = modal.querySelector('.modal__close');
   if (closeBtn) closeBtn.focus();
};

const closeProjectModal = () => {
   if (!modal || modal.hidden) return;
   modal.hidden = true;
   document.body.classList.remove('modal-open');
   if (lenis) lenis.start();
   if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
   }
};

document.querySelectorAll('.js-open-project').forEach((btn) => {
   btn.addEventListener('click', () => openProjectModal(btn.dataset.project, btn));
});

document.querySelectorAll('[data-modal-close]').forEach((el) => {
   el.addEventListener('click', closeProjectModal);
});

document.addEventListener('keydown', (event) => {
   if (event.key === 'Escape') {
      closeProjectModal();
      closeMenu();
      return;
   }

   if (event.key === 'Tab' && modal && !modal.hidden) {
      const focusables = modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
         event.preventDefault();
         last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
         event.preventDefault();
         first.focus();
      }
   }
});

/*=============== COPY EMAIL BUTTON ===============*/
const copyEmailBtn = document.getElementById('copy-email-btn');
const copyEmailIcon = copyEmailBtn ? copyEmailBtn.querySelector('i') : null;
if (copyEmailBtn && navigator.clipboard) {
   copyEmailBtn.addEventListener('click', async () => {
      try {
         await navigator.clipboard.writeText('sidharthsanthosh2004@gmail.com');
         if (copyEmailIcon) copyEmailIcon.className = 'ri-check-line';
         setTimeout(() => {
            if (copyEmailIcon) copyEmailIcon.className = 'ri-file-copy-line';
         }, 1800);
      } catch {
         // Ignore clipboard denial silently
      }
   });
}

/*=============== CONTACT FORM & EMAILJS ===============*/
const contactForm = document.getElementById('contact-form');
const contactStatus = document.getElementById('contact-message');
const contactSubmit = document.getElementById('contact-submit');
const contactSubmitLabel = contactSubmit ? contactSubmit.querySelector('span') : null;
const defaultSubmitText = contactSubmitLabel ? contactSubmitLabel.textContent : 'Send Message';
let isSubmitting = false;
let submitCooldownUntil = 0;

const EMAILJS_CONFIG = {
   serviceId: 'service_frej9ma',
   templateId: 'template_r6q25vj',
   publicKey: '-7McOd3rLvig3Chrz'
};

const setStatus = (text, type, fallbackUrl) => {
   if (!contactStatus) return;
   contactStatus.classList.remove('is-success', 'is-error');
   if (type) contactStatus.classList.add(type);
   if (fallbackUrl && isSafeHttpUrl(fallbackUrl) || (fallbackUrl && fallbackUrl.startsWith('mailto:'))) {
      const msgSpan = document.createElement('span');
      msgSpan.textContent = `${text} `;
      const link = document.createElement('a');
      link.href = fallbackUrl;
      link.textContent = 'Send via Email App';
      link.className = 'contact__fallback-link';
      contactStatus.replaceChildren(msgSpan, link);
   } else {
      contactStatus.textContent = text;
   }
};

const setSubmittingState = (submitting) => {
   isSubmitting = submitting;
   if (contactSubmit) {
      contactSubmit.disabled = submitting;
      if (submitting) {
         contactSubmit.setAttribute('aria-busy', 'true');
      } else {
         contactSubmit.removeAttribute('aria-busy');
      }
   }
   if (contactSubmitLabel) {
      contactSubmitLabel.textContent = submitting ? 'Sending...' : defaultSubmitText;
   }
};

if (contactForm) {
   contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      if (Date.now() < submitCooldownUntil) {
         setStatus('Please wait a few seconds before sending another message.', 'is-error');
         return;
      }

      const name = contactForm.user_name.value.trim();
      const email = contactForm.user_email.value.trim();
      const subject = contactForm.user_subject.value.trim();
      const message = contactForm.user_message.value.trim();

      if (!name || !email || !subject || !message) {
         setStatus('Please fill in all required fields before sending.', 'is-error');
         return;
      }

      if (name.length > 100 || email.length > 160 || subject.length > 160 || message.length > 3000) {
         setStatus('One or more fields exceed the allowed length.', 'is-error');
         return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
         setStatus('Please enter a valid email address.', 'is-error');
         return;
      }

      const mailtoBody = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailtoUrl = `mailto:sidharthsanthosh2004@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;

      const isEmailJsConfigured =
         typeof emailjs !== 'undefined' &&
         !EMAILJS_CONFIG.serviceId.startsWith('YOUR_') &&
         !EMAILJS_CONFIG.templateId.startsWith('YOUR_') &&
         !EMAILJS_CONFIG.publicKey.startsWith('YOUR_');

      if (isEmailJsConfigured) {
         setSubmittingState(true);
         setStatus('Sending message...', '');
         const templateParams = {
            name,
            email,
            title: subject,
            subject,
            message,
            time: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            from_name: name,
            from_email: email,
            reply_to: email,
            user_name: name,
            user_email: email,
            user_subject: subject,
            user_message: message
         };
         emailjs
            .send(
               EMAILJS_CONFIG.serviceId,
               EMAILJS_CONFIG.templateId,
               templateParams,
               { publicKey: EMAILJS_CONFIG.publicKey }
            )
            .then(() => {
               submitCooldownUntil = Date.now() + 10000;
               setStatus('Message sent successfully. Thank you for reaching out!', 'is-success');
               contactForm.reset();
            })
            .catch(() => {
               setStatus('Could not send via EmailJS right now.', 'is-error', mailtoUrl);
            })
            .finally(() => {
               setSubmittingState(false);
            });
      } else {
         window.location.href = mailtoUrl;
         setStatus('Opening your email app to send to sidharthsanthosh2004@gmail.com...', 'is-success');
         contactForm.reset();
      }
   });
}

/*=============== FOOTER YEAR ===============*/
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/*=============== SMOOTH INTERSECTION REVEAL TRANSITIONS ===============*/
const revealGroups = [
   '.home__content',
   '.home__photo-col',
   '.home__dev-col',
   '.quick-card',
   '.section__header',
   '.about__story',
   '.about__edu-card',
   '.project-card',
   '.gh-feed',
   '.journey-panel',
   '.skill-box',
   '.cert-card',
   '.contact__highlight-item',
   '.contact__form'
];

const revealElements = document.querySelectorAll(revealGroups.join(', '));
const groupCounters = new WeakMap();
revealElements.forEach((el) => {
   el.classList.add('reveal');
   const siblingGroup = el.parentElement;
   if (siblingGroup) {
      let tagMap = groupCounters.get(siblingGroup);
      if (!tagMap) {
         tagMap = Object.create(null);
         groupCounters.set(siblingGroup, tagMap);
      }
      const index = tagMap[el.tagName] || 0;
      tagMap[el.tagName] = index + 1;
      if (index > 0) {
         el.style.setProperty('--reveal-delay', `${Math.min(index * 65, 300)}ms`);
      }
   }
});

if ('IntersectionObserver' in window && !prefersReducedMotion) {
   const revealObserver = new IntersectionObserver(
      (entries, observer) => {
         entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
         });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
   );

   revealElements.forEach((el) => revealObserver.observe(el));
} else {
   revealElements.forEach((el) => el.classList.add('is-visible'));
}
