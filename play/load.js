/* The web shelf loads one guide and one model at a time. Imports never build URLs. */
(function (scope) {
  'use strict';
  const scripts = new Map(),
    jobs = new Map(),
    models = new Map(),
    guides = new Map();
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
  const registered = (id) => Object.hasOwn(scope.InsideTray, id);
  const known = (id) => Object.hasOwn(scope.InsideManifest, id);
  function model(id) {
    if (!registered(id)) return;
    return (
      models.get(id) || scope.InsideToys?.[id] || (id === 'clothespin' ? scope.InsideClip : null)
    );
  }
  function guide(id) {
    if (known(id)) return guides.get(id) || scope.InsideGuides?.[id];
  }
  function get(path) {
    if (!jobs.has(path)) {
      const request = fetch(path, { credentials: 'omit' })
        .then((r) => {
          if (!r.ok) throw Error('Toy unavailable');
          return r.json();
        })
        .finally(() => jobs.delete(path));
      jobs.set(path, request);
    }
    return jobs.get(path);
  }
  async function fetchToy(id) {
    if (!known(id)) return;
    if (location.protocol === 'file:' && !scope.InsideGuides) {
      await script('play/models.js?v=0100');
      return;
    }
    const requests = [];
    if (registered(id) && !model(id)) {
      requests.push(
        get('examples/' + id + '.inside.json').then((raw) => {
          const spec = scope.InsideSpec.validate(raw);
          if (spec.id !== (scope.InsideTray[id].modelId || id)) throw Error('Unexpected model');
          models.set(id, raw);
        })
      );
    }
    if (!guide(id)) {
      requests.push(
        get('guides/' + id + '.json').then((copy) => {
          if (!copy?.notes?.steps?.length || (registered(id) && !copy.english))
            throw Error('Missing guide');
          guides.set(id, copy);
        })
      );
    }
    await Promise.all(requests);
  }
  async function engine() {
    if (!scope.THREE) await script('vendor/three.min.js');
    if (!scope.InsideStage) await script('skills/inside-explainer/assets/stage.js?v=0100');
  }
  function ready(id, en) {
    return (
      !!scope.InsideStage &&
      (!known(id) || !!guide(id)) &&
      (!registered(id) || (!!model(id) && (!en || !!scope.InsideToyEnglish)))
    );
  }
  async function prepare(id, en) {
    await Promise.all([
      engine(),
      fetchToy(id),
      en && registered(id) && !scope.InsideToyEnglish ? script('play/english.js?v=0100') : null,
    ]);
    if (!ready(id, en)) throw Error('Missing model assets');
  }
  scope.InsideLoader = {
    model,
    guide,
    ready,
    prepare,
    player: () => (scope.InsidePlayer ? Promise.resolve() : script('play/player.js?v=0100')),
  };
})(globalThis);
