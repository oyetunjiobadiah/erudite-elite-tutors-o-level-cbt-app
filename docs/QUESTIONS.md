# Questions

One file per subject in `content/questions/`, one question per line:

```json
{"id":"a1b2c3d4e5f6","topic":"Sets","question":"If $n(A) = 5$ ...","options":["2","5","7","9"],"correct":1,"explanation":"Working shown."}
```

- `id` must be unique in the file and must never change, because saved results point to it.
- `correct` is the position of the answer: 0 = A, 1 = B, 2 = C, 3 = D, 4 = E.
- 4 or 5 options. Maths goes between `$` signs, with `\\` for each backslash.
- `diagram` is optional. The types are listed at the top of `components/Diagram.jsx`.
- `exams` is optional: `["waec"]` or `["neco"]` limits a question to one exam body.

Run `npm run check:questions` after every change.

## Checking against the O'level syllabus

The starter banks came from TestHub and follow the **JAMB** topic list. For each topic:

1. Compare it with the current WAEC and NECO syllabuses. Remove what is not examined and add what is missing.
2. Read the explanations. Some only say the other options "do not answer the question correctly"; rewrite those.
3. Add the topic to `content/reviewed-topics.json`, for example `{"mathematics": ["Sets", "Surds"]}`.
