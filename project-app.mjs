import { Project, ProjectCatalog } from './project-model.mjs';

const catalog = new ProjectCatalog([
  new Project({
    id: 'water-data',
    title: { en: 'Water Quality Data Analysis', ko: '수질 데이터 분석' },
    description: {
      en: 'Exploring how Python can be used to organize, analyze, and visualize environmental water quality datasets.',
      ko: 'Python으로 수질 데이터를 정리하고 분석·시각화하는 방법을 탐구합니다.'
    },
    tags: [
      { en: 'Python', ko: 'Python' },
      { en: 'Data Visualization', ko: '데이터 시각화' }
    ]
  }),
  new Project({
    id: 'monitoring',
    title: { en: 'Environmental Monitoring Tools', ko: '환경 모니터링 도구' },
    description: {
      en: 'Exploring software tools that present environmental measurement data in accessible and meaningful ways.',
      ko: '환경 측정 데이터를 이해하기 쉽고 의미 있게 보여주는 소프트웨어 도구를 탐구합니다.'
    },
    tags: [
      { en: 'Software Development', ko: '소프트웨어 개발' },
      { en: 'Environmental Data', ko: '환경 데이터' }
    ]
  })
]);

class ProjectView {
  #list = document.querySelector('#project-list');
  #select = document.querySelector('#project-tag');
  #empty = document.querySelector('#project-empty');
  #count = document.querySelector('#project-count');

  render(catalog) {
    const lang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
    const selected = catalog.tag;
    this.#select.replaceChildren();
    this.#select.add(new Option(lang === 'ko' ? '모든 태그' : 'All tags', ''));
    catalog.tags().forEach(tag => this.#select.add(new Option(tag[lang], tag.en)));
    this.#select.value = selected;

    const cards = catalog.results().map(project => {
      const card = document.createElement('article');
      card.className = 'card';
      const state = document.createElement('span');
      state.className = 'project-state';
      const number = String(catalog.numberOf(project)).padStart(2, '0');
      state.textContent = lang === 'ko' ? `계획 중 / 아이디어 ${number}`
        : `Planned / Idea ${number}`;
      const title = document.createElement('h3');
      title.textContent = project.title(lang);
      const description = document.createElement('p');
      description.textContent = project.description(lang);
      card.append(state, title, description);
      project.tags(lang).forEach(value => {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = value;
        card.append(tag);
      });
      return card;
    });
    this.#list.replaceChildren(...cards);
    this.#empty.hidden = cards.length !== 0;
    this.#empty.textContent = lang === 'ko' ? '일치하는 프로젝트가 없습니다.' : 'No matching projects.';
    this.#count.textContent = lang === 'ko'
      ? `${cards.length}개 / 전체 ${catalog.size}개`
      : `${cards.length} of ${catalog.size} projects`;
  }
}

const view = new ProjectView();
const search = document.querySelector('#project-search');
const tag = document.querySelector('#project-tag');
const reset = document.querySelector('#project-reset');

search.addEventListener('input', () => {
  catalog.setQuery(search.value);
  view.render(catalog);
});
tag.addEventListener('change', () => {
  catalog.setTag(tag.value);
  view.render(catalog);
});
reset.addEventListener('click', () => {
  catalog.clear();
  search.value = '';
  view.render(catalog);
});
document.querySelector('.language-toggle').addEventListener('click', () => {
  search.placeholder = document.documentElement.lang === 'ko' ? '프로젝트 검색' : 'Search projects';
  search.setAttribute('aria-label', search.placeholder);
  view.render(catalog);
});
view.render(catalog);
