/* Only editorial text is localized. The source geometry stays shared across languages. */
(function (scope) {
  'use strict';
  scope.InsideToyEnglish = (id, model) => {
    const { parts, ...words } = scope.InsideLoader.guide(id).english;
    return {
      ...model,
      ...words,
      parts: model.parts.map((part) => {
        const [name, note] = parts[part.id];
        return { ...part, name, note };
      }),
    };
  };
})(globalThis);
