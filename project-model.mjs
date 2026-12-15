// A project owns its validated content. The catalog owns the collection and view criteria.
export class Project {
  #id;
  #title;
  #description;
  #tags;

  constructor({ id, title, description, tags }) {
    if (typeof id !== 'string' || !id.trim()) throw new Error('Project id is required');
    for (const [name, value] of Object.entries({ title, description })) {
      if (!value || !['en', 'ko'].every(lang =>
        typeof value[lang] === 'string' && value[lang].trim())) {
        throw new Error(`Project ${name} needs English and Korean text`);
      }
    }
    if (!Array.isArray(tags) || tags.length === 0 ||
        tags.some(tag => !tag || !['en', 'ko'].every(lang =>
          typeof tag[lang] === 'string' && tag[lang].trim()))) {
      throw new Error('Project needs at least one bilingual tag');
    }
    this.#id = id.trim();
    this.#title = { en: title.en.trim(), ko: title.ko.trim() };
    this.#description = { en: description.en.trim(), ko: description.ko.trim() };
    this.#tags = tags.map(tag => ({ en: tag.en.trim(), ko: tag.ko.trim() }));
  }

  get id() { return this.#id; }
  title(lang) { return this.#title[lang]; }
  description(lang) { return this.#description[lang]; }
  tags(lang) { return this.#tags.map(tag => tag[lang]); }
  matches(query, tag) {
    const searchable = [
      ...Object.values(this.#title), ...Object.values(this.#description),
      ...this.#tags.flatMap(item => Object.values(item))
    ].join(' ').toLocaleLowerCase();
    return (!query || searchable.includes(query.toLocaleLowerCase())) &&
      (!tag || this.#tags.some(item => item.en === tag));
  }
}

export class ProjectCatalog {
  #projects = [];
  #query = '';
  #tag = '';

  constructor(projects = []) {
    projects.forEach(project => this.add(project));
  }
  add(project) {
    if (!(project instanceof Project)) throw new TypeError('Expected a Project');
    if (this.#projects.some(item => item.id === project.id)) {
      throw new Error('Duplicate project id');
    }
    this.#projects.push(project);
  }
  setQuery(query) {
    if (typeof query !== 'string') throw new TypeError('Query must be text');
    this.#query = query.trim();
  }
  setTag(tag) {
    if (typeof tag !== 'string') throw new TypeError('Tag must be text');
    if (tag && !this.tags().some(item => item.en === tag)) {
      throw new Error('Unknown tag');
    }
    this.#tag = tag;
  }
  clear() { this.#query = ''; this.#tag = ''; }
  get query() { return this.#query; }
  get tag() { return this.#tag; }
  get size() { return this.#projects.length; }
  numberOf(project) { return this.#projects.indexOf(project) + 1; }
  tags() {
    const unique = new Map();
    this.#projects.forEach(project => project.tags('en').forEach((name, index) => {
      if (!unique.has(name)) unique.set(name, { en: name, ko: project.tags('ko')[index] });
    }));
    return [...unique.values()];
  }
  results() { return this.#projects.filter(project => project.matches(this.#query, this.#tag)); }
}
