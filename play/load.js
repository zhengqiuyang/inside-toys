/* Fetch only registered v1 files. Imports are never used to build URLs. */
(function (scope) {
  'use strict';
  const scripts = new Map(),
    jobs = new Map();
  const models = new Map();
  function script(path) {
    if (!scripts.has(path)) {
      const job = new Promise((resolve, reject) => {
        const tag = document.createElement('script');
        tag.src = path;
        tag.onload = resolve;
        tag.onerror = () => {
          scripts.delete(path);
          tag.remove();
          reject(Error('Script unavailable'));
        };
        document.head.append(tag);
      });
      scripts.set(path, job);
    }
    return scripts.get(path);
  }
  function registered(id) {
    return Object.hasOwn(scope.InsideTray, id);
  }
  function model(id) {
    if (!registered(id)) return undefined;
    if (models.has(id)) return models.get(id);
    return scope.InsideToys?.[id] || (id === 'clothespin' ? scope.InsideClip : null);
  }
  async function fetchToy(id) {
    if (!registered(id) || model(id)) return;
    if (location.protocol === 'file:') {
      await script('play/models.js?v=070');
      return;
    }
    if (!jobs.has(id)) {
      const job = fetch('examples/' + id + '.inside.json', { credentials: 'omit' })
        .then((r) => {
          if (!r.ok) throw Error('Model unavailable');
          return r.json();
        })
        .then((raw) => {
          const spec = scope.InsideSpec.validate(raw);
          if (spec.id !== (scope.InsideTray[id].modelId || id)) throw Error('Unexpected model');
          models.set(id, raw);
        })
        .finally(() => jobs.delete(id));
      jobs.set(id, job);
    }
    return jobs.get(id);
  }
  async function engine() {
    if (!scope.THREE) await script('vendor/three.min.js');
    if (!scope.InsideStage) await script('skills/inside-explainer/assets/stage.js?v=070');
  }
  function ready(id, en) {
    return (
      !!scope.InsideStage && (!registered(id) || (!!model(id) && (!en || !!scope.InsideToyEnglish)))
    );
  }
  async function prepare(id, en) {
    await Promise.all([
      engine(),
      fetchToy(id),
      en && registered(id) && !scope.InsideToyEnglish ? script('play/english.js?v=070') : null,
    ]);
    if (!ready(id, en)) throw Error('Missing model assets');
  }
  scope.InsideLoader = {
    model,
    ready,
    prepare,
    player: () => (scope.InsidePlayer ? Promise.resolve() : script('play/player.js?v=070')),
  };
})(globalThis);
