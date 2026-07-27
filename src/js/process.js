import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initProcess() {
  const section = document.getElementById('process');
  if (!section) return;
  const steps = gsap.utils.toArray('.process__step', section);

  steps.forEach((step) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 62%',
      end: 'bottom 42%',
      onEnter: () => step.classList.add('is-active'),
      onEnterBack: () => step.classList.add('is-active'),
      onLeave: () => step.classList.remove('is-active'),
      onLeaveBack: () => step.classList.remove('is-active'),
    });
  });
}
