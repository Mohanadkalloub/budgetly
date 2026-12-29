---
name: add-translation
description: Add or change user-facing text in Budgetly in both English and Arabic. Use whenever a component needs a new label, message, error or placeholder.
---

# Add or change UI text

1. Add the key to `en` in `packages/core/src/i18n/messages.ts`, grouped with its feature prefix
   (`budget.*`, `goal.*`, `error.*`…). English is the reference type: the key now exists in `MessageKey`.
2. Add the same key to `ar`. TypeScript fails until you do; the i18n test also checks that both
   languages use the same `{placeholders}`.
3. Arabic copy: natural Modern Standard Arabic that reads well to Palestinian, Gulf and Egyptian users;
   keep it as short as the English so buttons don't overflow. Numbers stay Latin digits (`ar-u-nu-latn`).
4. Use it with `t('key', { name: value })` (`useT()` on both apps). Never concatenate translated fragments:
   word order differs in Arabic, so put the whole sentence in one message with placeholders.
5. Check the screen in Arabic: alignment, truncation, and that numbers inside the sentence read correctly.
