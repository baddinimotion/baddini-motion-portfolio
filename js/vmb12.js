import { assetPath, escapeHtml as html } from './projects.js?v=vmb12-cards';

function carouselImage(name, alt, className = '') {
  const src = assetPath('images/projects/carrosseis-vmb12/' + name + '.jpg');
  return `<img class="${className}" src="${html(src)}" alt="${html(alt)}" width="804" height="1072" loading="lazy">`;
}

export function renderVmb12(project) {
  const sections = project.modules.map((group, index) => `
    <section class="vmb-series${index === 4 ? ' vmb-series-pan' : ''}">
      <header>
        <h2>${html(group.title)}</h2>
        <p class="mono">${group.items.length} cards · 1080 × 1440</p>
        ${group.text ? `<p>${html(group.text)}</p>` : ''}
      </header>
      <div class="vmb-cards">
        ${group.items.map(item => `
          <img src="${html(assetPath(item.src))}" alt="${html(item.alt)}" width="804" height="1072" loading="lazy">
        `).join('')}
      </div>
    </section>
  `).join('');

  return `
    <header class="vmb-hero">
      <div class="vmb-hero-copy">
        <p class="mono">Designer Gráfico</p>
        <h1><span>Carrosséis</span><em>VMB12</em></h1>
        <p>${html(project.description)}</p>
        <dl class="vmb-stats">
          <div><dt>5</dt><dd>Séries</dd></div>
          <div><dt>38</dt><dd>Cards</dd></div>
          <div><dt>2</dt><dd>Identidades</dd></div>
        </dl>
      </div>
      <div class="vmb-collage">
        ${carouselImage('dados-01', 'VMB12 em números', 'vmb-art-data')}
        ${carouselImage('pan-01', 'Pan-Americano Lima', 'vmb-art-pan')}
        ${carouselImage('melhores-01', 'Melhores momentos', 'vmb-art-highlights')}
      </div>
    </header>
    <section class="vmb-overview">
      <div>
        <h2>Texto é imagem.<br><em>Cada slide ganha o próximo swipe.</em></h2>
        <p>Um sistema visual único para dezenas de peças: grid fixo, tipografia condensada, fotos reais com tratamento de marca e templates por tipo de conteúdo.</p>
      </div>
      <dl>
        <div><dt class="mono">Cliente</dt><dd>${html(project.client)}</dd></div>
        <div><dt class="mono">Função</dt><dd>${html(project.role)}</dd></div>
        <div><dt class="mono">Entregas</dt><dd>Carrosséis, cards de campeões, stories e reels</dd></div>
        <div><dt class="mono">Ferramentas</dt><dd>Photoshop + scripts ExtendScript que montam os slides a partir do KV</dd></div>
      </dl>
    </section>
    ${sections}
    <footer class="vmb-closing">
      <h2>Vamos criar algo incrível!</h2>
      <a class="contact-link mono" href="mailto:baddinimotion@outlook.com">Vamos conversar +</a>
    </footer>
    <nav class="case-foot mono">
      <a href="./index.html?work=graphic#work">← <span>Voltar aos trabalhos</span></a>
    </nav>
  `;
}
