import { gsap } from 'gsap';
import { getReadyTourZones } from '../data/property-experiences.js';
import { trackEvent } from './analytics.js';
import { canPlayTeaser, getDeploymentScope } from './deployment-scope.js';
import {
  isTrustedViewerMessage,
  viewerUrlForZone,
} from './viewer-handshake.js';

function sessionGet(key) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function sessionSet(key, value) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in strict privacy modes; the experience still works.
  }
}

function supportsGpuTour() {
  if (navigator.gpu) return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function fallbackReason() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'reduced_motion';
  if (navigator.connection?.saveData) return 'save_data';
  if (navigator.deviceMemory && navigator.deviceMemory <= 4) return 'low_memory';
  if (!supportsGpuTour()) return 'gpu_unavailable';
  return null;
}

function approvedTeaser(experience, deploymentScope) {
  const teaser = experience.intro?.teaser;
  return canPlayTeaser(teaser, deploymentScope) ? teaser : null;
}

export function initPropertyExperience(property, experience) {
  const root = document.querySelector('[data-property-experience]');
  if (!root || !property || !experience || root.dataset.propertyId !== property.id) return;

  const poster = root.querySelector('[data-experience-poster]');
  const videoSlot = root.querySelector('[data-experience-video]');
  const controls = root.querySelector('[data-experience-controls]');
  const primary = root.querySelector('[data-experience-primary]');
  const replay = root.querySelector('[data-experience-replay]');
  const status = root.querySelector('[data-experience-status]');
  const viewer = root.querySelector('[data-tour-viewer]');
  const viewerFrame = root.querySelector('[data-tour-frame]');
  const zoneNav = root.querySelector('[data-tour-zones]');
  const closeViewer = root.querySelector('[data-tour-close]');
  const readyZones = getReadyTourZones(property.id);
  const deploymentScope = getDeploymentScope();
  const deviceReason = fallbackReason();
  const tourReady = experience.status === 'tour_ready' && readyZones.length > 0 && !deviceReason;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeVideo = null;
  let introTimeout = null;
  let iframeTimeout = null;
  let viewerMessageHandler = null;

  const clearViewerLoad = () => {
    clearTimeout(iframeTimeout);
    iframeTimeout = null;
    if (viewerMessageHandler) window.removeEventListener('message', viewerMessageHandler);
    viewerMessageHandler = null;
    if (viewerFrame) {
      viewerFrame.onload = null;
      viewerFrame.onerror = null;
    }
  };

  const showControls = () => {
    root.classList.add('is-ready');
    controls?.removeAttribute('aria-hidden');
  };

  const completeIntro = (mode = 'poster') => {
    clearTimeout(introTimeout);
    sessionSet(experience.intro.sessionKey, '1');
    showControls();
    if (mode === 'teaser') {
      trackEvent('teaser_complete', { property_id: property.id, mode: 'web_16_9' });
    }
  };

  const removeVideo = () => {
    clearTimeout(introTimeout);
    if (!activeVideo) return;
    activeVideo.pause();
    activeVideo.removeAttribute('src');
    activeVideo.load();
    activeVideo.remove();
    activeVideo = null;
    root.classList.remove('has-video');
  };

  const playPosterIntro = () => {
    removeVideo();
    root.classList.remove('is-ready');
    if (!poster || reduceMotion) {
      completeIntro('poster');
      return;
    }

    gsap.killTweensOf(poster);
    gsap.fromTo(
      poster,
      { scale: 1.065, opacity: 0.78 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.35,
        ease: 'power3.out',
        onComplete: () => completeIntro('poster'),
      }
    );
  };

  const playIntro = () => {
    const teaser = !deviceReason ? approvedTeaser(experience, deploymentScope) : null;
    if (!teaser || !videoSlot) {
      playPosterIntro();
      return;
    }

    removeVideo();
    root.classList.remove('is-ready');
    const video = document.createElement('video');
    video.className = 'property-experience__video';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', 'AI-assisted cinematic introduction to The Meridian House');
    video.src = teaser.webSrc;
    activeVideo = video;
    videoSlot.append(video);
    root.classList.add('has-video');

    const fallback = () => {
      removeVideo();
      if (status) status.textContent = experience.fallback.message;
      playPosterIntro();
    };
    video.addEventListener('error', fallback, { once: true });
    video.addEventListener('ended', () => completeIntro('teaser'), { once: true });
    introTimeout = window.setTimeout(
      fallback,
      Math.max(12_000, (Number(teaser.durationSeconds) || 6) * 1_000 + 6_000)
    );
    video.play().catch(fallback);
  };

  const useGalleryFallback = () => {
    const target = document.querySelector(experience.fallback.anchor) || document.querySelector('#property-details');
    target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    trackEvent('tour_start', {
      property_id: property.id,
      mode: 'photo_gallery',
      reason: deviceReason || experience.status,
    });
  };

  const loadZone = (zone) => {
    const selected = viewerUrlForZone(zone);
    if (!viewer || !viewerFrame || !selected) {
      useGalleryFallback();
      return;
    }
    clearViewerLoad();
    viewer.hidden = false;
    root.classList.add('is-viewing-tour');
    viewerFrame.hidden = false;
    viewerFrame.title = `${property.name} — ${zone.label} interactive tour`;
    if (status) status.textContent = `Loading ${zone.label}…`;

    zoneNav?.querySelectorAll('button').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.zoneId === zone.id);
      button.setAttribute('aria-pressed', String(button.dataset.zoneId === zone.id));
    });

    const failViewer = (reason) => {
      clearViewerLoad();
      viewerFrame.removeAttribute('src');
      viewerFrame.hidden = true;
      viewer.hidden = true;
      root.classList.remove('is-viewing-tour');
      if (status) status.textContent = 'The interactive tour could not load. Opening the photo tour instead.';
      trackEvent('tour_start', {
        property_id: property.id,
        mode: 'photo_gallery',
        reason,
      });
      const target = document.querySelector(experience.fallback.anchor) || document.querySelector('#property-details');
      target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    };

    const loaded = () => {
      clearViewerLoad();
      if (status) status.textContent = `${zone.label} interactive tour loaded.`;
      trackEvent('tour_start', { property_id: property.id, mode: '3d_splat' });
      trackEvent('tour_zone_enter', { property_id: property.id, zone_id: zone.id });
    };

    viewerMessageHandler = (event) => {
      if (
        !isTrustedViewerMessage(event, {
          expectedOrigin: window.location.origin,
          frameWindow: viewerFrame.contentWindow,
          propertyId: property.id,
          zoneId: zone.id,
          variant: selected.variant,
        })
      ) return;
      if (event.data.type === 'viewer_ready') loaded();
      else failViewer(event.data.code || 'viewer_error');
    };
    window.addEventListener('message', viewerMessageHandler);

    // An iframe load only proves that an HTML document arrived. A 404 or a
    // viewer whose SOG/WebGL initialization failed must never be marked ready.
    viewerFrame.onload = () => {
      try {
        const marker = viewerFrame.contentDocument?.querySelector(
          'meta[name="boca-viewer-handshake"][content="v1"]'
        );
        if (!marker) failViewer('viewer_document_invalid');
      } catch {
        failViewer('viewer_origin_invalid');
      }
    };
    viewerFrame.onerror = () => failViewer('viewer_document_error');
    iframeTimeout = window.setTimeout(() => failViewer('viewer_handshake_timeout'), 20_000);
    // Register the handshake before navigation so a fast cached first frame
    // cannot race past the parent listener.
    viewerFrame.src = selected.url;
  };

  if (tourReady) {
    primary.textContent = 'Explore in 3D';
    primary.dataset.mode = 'tour';
    if (status) status.textContent = 'Interactive tour available. It loads only after you choose to enter.';

    for (const zone of readyZones) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'property-experience__zone';
      button.textContent = zone.label;
      button.dataset.zoneId = zone.id;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => loadZone(zone));
      zoneNav?.append(button);
    }
  } else {
    primary.textContent = 'Continue to the photo tour';
    primary.dataset.mode = 'gallery';
    if (status) {
      status.textContent = deviceReason
        ? `Interactive mode skipped (${deviceReason.replaceAll('_', ' ')}). The real-photo tour is available below.`
        : experience.fallback.message;
    }
  }

  primary?.addEventListener('click', () => {
    if (tourReady) loadZone(readyZones[0]);
    else useGalleryFallback();
  });

  replay?.addEventListener('click', () => {
    if (viewer && !viewer.hidden) closeViewer?.click();
    playIntro();
  });

  closeViewer?.addEventListener('click', () => {
    clearViewerLoad();
    viewerFrame?.removeAttribute('src');
    if (viewerFrame) viewerFrame.hidden = true;
    if (viewer) viewer.hidden = true;
    root.classList.remove('is-viewing-tour');
    showControls();
    primary?.focus();
  });

  const introSeen = experience.intro.playOncePerSession && sessionGet(experience.intro.sessionKey) === '1';
  if (introSeen || reduceMotion || navigator.connection?.saveData) {
    showControls();
  } else {
    playIntro();
  }
}
