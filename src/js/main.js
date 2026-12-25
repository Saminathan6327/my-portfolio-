import { initThreeProject } from './three-project.js';
import { initReactiveGrid } from './reactive-grid.js';
import { initTerminal } from './terminal.js';
import { initNavigation } from './navigation.js';
import { initTheme } from './theme.js';
import { initContact } from './contact.js';
import { initAsciiReveal } from './ascii-reveal.js';
import { initMagicCursor } from './magic-cursor.js';
import { initNeonBorder } from './neon-border.js';
import { initVortexDust } from './vortex-dust.js';
import { initPixelRunGame } from './pixel-run-game.js';
import { SKILLS, SKILL_CATEGORIES, PROJECTS, EXPERIENCES, ACHIEVEMENTS } from './data.js';
const profileImg = './saminathan-profile.webp';

document.addEventListener('DOMContentLoaded', () => {
  // 0. Dynamic Copyright Year
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 1. Initialize Core Infrastructure & Physics Cursor
  initTheme();
  initNavigation();
  initContact();
  initTerminal();
  initMagicCursor({
    fillColor: "#16E263",
    cursorSize: 14,
    enableStretch: false,
    enableGlow: false
  });

  // 2. Initialize Vortex Dust Canvas in Hero Card
  const heroWrapper = document.querySelector('.hero-3d-wrapper') || document.getElementById('hero-canvas');
  if (heroWrapper) {
    initVortexDust(heroWrapper, {
      colorA: "#FFFFFF",
      colorB: "#10b981",
      count: 20,
      size: 8,
      pull: 20,
      speed: 10,
      followPointer: true,
      strength: 10
    });
  }

  // 3. Initialize Interactive Portrait & ASCII Reveal Overlay in About Section
  const asciiCanvas = document.getElementById('ascii-portrait-canvas');
  const portraitCard = document.querySelector('.portrait-card');
  const toggleBtn = document.getElementById('toggle-portrait-mode');

  if (asciiCanvas) {
    initAsciiReveal(asciiCanvas, {
      src: profileImg,
      fit: 'cover',
      focusY: 15,
      columns: 130,
      ramp: ' .:-=+*#%@',
      contrast: 110,
      inkColor: '#10b981',
      reveal: true,
      revealOptions: { size: 90, softness: 20 }
    });

    // Default to Photo mode (photo is 100% visible by default)
    asciiCanvas.style.opacity = '0';
  }

  if (toggleBtn && asciiCanvas && portraitCard) {
    let asciiActive = false;

    // Hover effect: show ASCII matrix reveal when mouse enters portrait card (if mode is not locked to ASCII)
    portraitCard.addEventListener('mouseenter', () => {
      if (!asciiActive) {
        asciiCanvas.style.opacity = '0.85';
      }
    });

    portraitCard.addEventListener('mouseleave', () => {
      if (!asciiActive) {
        asciiCanvas.style.opacity = '0';
      }
    });

    // Toggle button: lock ASCII Matrix mode or switch back to crisp Photo mode
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      asciiActive = !asciiActive;
      toggleBtn.setAttribute('aria-pressed', String(asciiActive));
      if (asciiActive) {
        asciiCanvas.style.opacity = '1';
        toggleBtn.innerHTML = `<span class="toggle-icon" aria-hidden="true">📷</span>`;
        toggleBtn.setAttribute('title', 'Switch to photo view');
        toggleBtn.setAttribute('aria-label', 'Switch to photo portrait view');
        toggleBtn.style.borderColor = 'var(--accent-primary)';
      } else {
        asciiCanvas.style.opacity = '0';
        toggleBtn.innerHTML = `<span class="toggle-icon" aria-hidden="true">👾</span>`;
        toggleBtn.setAttribute('title', 'Switch to ASCII view');
        toggleBtn.setAttribute('aria-label', 'Switch to ASCII portrait view');
        toggleBtn.style.borderColor = 'rgba(16, 185, 129, 0.4)';
      }
    });
  }

  if (portraitCard) {
    initNeonBorder(portraitCard, {
      color: "#1BB754",
      rounded: 39,
      thickness: 2,
      borderSize: 25,
      glow: 100,
      speed: 16
    });
  }

  // 4. Render Skills Category & Cards
  renderSkills();

  // 5. Render Projects & Initialize 3D Project Viewer & Reactive Grid
  const projectStageContainer = document.getElementById('project-3d-stage');
  let reactiveGridInstance = null;
  if (projectStageContainer) {
    reactiveGridInstance = initReactiveGrid(projectStageContainer, {
      shape: PROJECTS[0]?.gridShape || "diamond",
      fill: "solid",
      strokeWidth: 1.5,
      particleColor: "rgba(255, 255, 255, 0.18)",
      backgroundColor: "#000000",
      maxSize: 36,
      minSize: 12,
      gap: 4,
      influence: 300
    });
  }

  const threeProject = initThreeProject('project-3d-stage');
  renderProjects(threeProject, reactiveGridInstance);

  // 6. Render Experience Timeline
  renderExperience();

  // 7. Render Achievements
  renderAchievements();

  // 8. Initialize Originkit Pixel Run Game in Contact Section
  const pixelRunHost = document.getElementById('pixel-run-game');
  if (pixelRunHost) {
    initPixelRunGame(pixelRunHost, {
      background: "#0A5930",
      ink: "#FFF8F8",
      startSpeed: 420,
      maxSpeed: 980,
      gravity: 4780,
      jump: 1480,
      showHud: true,
      attract: true,
      farDashSpeed: 100,
    });
  }
});

// Render Skills Component
function renderSkills() {
  const filterContainer = document.getElementById('skills-filter');
  const gridContainer = document.getElementById('skills-grid');
  if (!gridContainer) return;

  // Render Filter Tabs
  if (filterContainer) {
    filterContainer.innerHTML = SKILL_CATEGORIES.map((cat, index) => `
      <button class="filter-btn ${index === 0 ? 'active' : ''}" data-category="${cat.id}">
        ${cat.label}
      </button>
    `).join('');

    filterContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.category;
      filterSkillsGrid(category);
    });
  }

  // Initial Grid Render
  filterSkillsGrid('all');

  function filterSkillsGrid(categoryId) {
    const filtered = categoryId === 'all' 
      ? SKILLS 
      : SKILLS.filter(s => s.category === categoryId);

    gridContainer.innerHTML = filtered.map(skill => `
      <div class="skill-card">
        <div class="skill-header">
          <span class="skill-name">${skill.name}</span>
          <span class="skill-tag">${skill.tag}</span>
        </div>
        <div class="skill-bar-bg">
          <div class="skill-bar-fill" style="width: ${skill.level}%;"></div>
        </div>
      </div>
    `).join('');
  }
}

// Render Projects Component & 3D Stage Logic
function renderProjects(threeProjectInstance, reactiveGridInstance) {
  const stageDetailsContainer = document.getElementById('project-stage-details');
  let activeIndex = 0;

  // Update Featured Stage Content
  function updateFeaturedStage(index) {
    const project = PROJECTS[index];
    if (!project) return;

    if (threeProjectInstance) {
      threeProjectInstance.updateMesh(project.geometryType, project.color);
    }

    if (reactiveGridInstance && project.gridShape) {
      reactiveGridInstance.updateOptions({ shape: project.gridShape });
    }

    if (stageDetailsContainer) {
      stageDetailsContainer.innerHTML = `
        <!-- Interactive Project Switcher Tabs -->
        <div class="project-selector-tabs">
          ${PROJECTS.map((proj, i) => `
            <button
              type="button"
              class="stage-tab-btn ${i === index ? 'active' : ''}"
              data-index="${i}"
              aria-pressed="${i === index ? 'true' : 'false'}"
            >
              0${i + 1}. ${proj.title}
            </button>
          `).join('')}
        </div>

        <div class="section-tag">${project.subtitle}</div>
        <h3 class="project-stage-title">${project.title}</h3>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 1.02rem; line-height: 1.6;">${project.description}</p>
        
        <ul style="margin-bottom: 2rem; padding-left: 1.2rem; color: var(--text-secondary);">
          ${project.highlights.map(h => `<li style="margin-bottom: 0.5rem; line-height: 1.5;">${h}</li>`).join('')}
        </ul>

        <div class="project-tags">
          ${project.tags.map(t => `<span class="project-tag">${t}</span>`).join('')}
        </div>

        <div style="display: flex; gap: 1rem; margin-top: 2rem; flex-wrap: wrap;">
          <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            View on GitHub
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
          </a>
        </div>
      `;

      // Wire stage nav tabs
      stageDetailsContainer.querySelectorAll('.stage-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.dataset.index, 10);
          activeIndex = idx;
          updateFeaturedStage(idx);
        });
      });
    }
  }

  // Initial Stage Render
  updateFeaturedStage(0);
}

// Render Experience Timeline
function renderExperience() {
  const timelineContainer = document.getElementById('experience-timeline');
  if (!timelineContainer) return;

  timelineContainer.innerHTML = EXPERIENCES.map(exp => `
    <div class="timeline-item">
      <div class="timeline-dot"></div>
      <div class="timeline-card">
        <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-primary); margin-bottom: 0.25rem;">
          ${exp.period} · ${exp.location}
        </div>
        <h4 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.25rem;">${exp.role}</h4>
        <div style="font-weight: 600; color: var(--text-secondary); margin-bottom: 1rem;">${exp.company}</div>
        <p style="color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 1rem;">${exp.description}</p>
        <ul style="padding-left: 1.2rem; color: var(--text-muted); font-size: 0.875rem; margin-bottom: 1rem;">
          ${exp.achievements.map(a => `<li style="margin-bottom: 0.35rem;">${a}</li>`).join('')}
        </ul>
        <div class="project-tags">
          ${exp.skills.map(s => `<span class="project-tag">${s}</span>`).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

// Render Achievements
function renderAchievements() {
  const gridContainer = document.getElementById('achievements-grid');
  if (!gridContainer) return;

  gridContainer.innerHTML = ACHIEVEMENTS.map(ach => `
    <div class="achievement-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
        <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-secondary);">${ach.issuer}</span>
        <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted);">${ach.date}</span>
      </div>
      <h4 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem;">${ach.title}</h4>
      <p style="color: var(--text-secondary); font-size: 0.875rem;">${ach.description}</p>
    </div>
  `).join('');
}
