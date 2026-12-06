# Độ phủ ngữ pháp so với CEFR-J Grammar Profile

> Sinh bởi `node scripts/content-qa/grammar-map-check.mjs --cefrj --write`. Thước ngoài, chỉ đối chiếu (không ship lại dữ liệu).
> Nguồn: CEFR-J Grammar Profile ver. 20180315 – Tono Laboratory, Tokyo University of Foreign Studies (openlanguageprofiles/olp-en-cefrj). Bản đối chiếu mã: `content/framework/cefrj-grammar-map.json`.

**170 mục CEFR-J có cấp** ↔ 300 điểm của Lexkite: **121 phủ đúng cấp**, **42 dạy muộn hơn cấp CEFR-J**, **7 chưa có điểm**. 200 điểm Lexkite nằm ngoài CEFR-J (mở rộng B2–C2, chính tả, từ vựng…).

| Cấp CEFR-J | Mục | Phủ đúng cấp | Dạy muộn | Thiếu |
|---|---|---|---|---|
| A1 | 63 | 39 | 24 | 0 |
| A2 | 32 | 20 | 10 | 2 |
| B1 | 41 | 33 | 4 | 4 |
| B2 | 34 | 29 | 4 | 1 |

## Thiếu (chưa có điểm tương ứng) – theo cấp CEFR-J

### A2
- CEFR-J 17: DETERMINER: another (`DT.another`)
- CEFR-J 185: RELATIVE ADVERB: WITH (`RBREL`)

### B1
- CEFR-J 29: PRONOUN: others (excluding 'the (`P.others`)
- CEFR-J 149: here is/are (`EX.here.AFF`)
- CEFR-J 167: WH-+to+INFINITIVE (`TO.WH_to_do`)
- CEFR-J 186: RELATIVE ADVERB: WITHOUT ANTECEDENT (`RBREL.NOANT`)

### B2
- CEFR-J 26: INDEFINITE PRONOUN: none (`PIND.none`)

## Dạy muộn hơn cấp CEFR-J (điểm Lexkite sớm nhất ở cấp sau)

### CEFR-J A1
- 10: It is → Lexkite A2 (it-empty-subject)
- 16: DETERMINER: no → Lexkite B1 (determiners-each-every-all)
- 24: INDEFINITE PRONOUNS → Lexkite A2 (indefinite-pronouns)
- 38: COMPARATIVE OF SUPERIORITY: -er → Lexkite A2 (comparatives-short)
- 40: SUPERLATIVE OF SUPERIORITY: -est → Lexkite A2 (superlatives)
- 55: PHRASAL VERBS (V+PARTICLE) → Lexkite B2 (phrasal-verbs-separable)
- 57: PHRASAL VERBS (V+PARTICLE+PREP+NP) → Lexkite B2 (phrasal-verbs-separable)
- 73: PASSIVE: PRESENT → Lexkite B1 (passive-present-past)
- 88: TO-INFINITIVE: to DO (not preceded by 'not') → Lexkite A2 (want-to-infinitive)
- 101: VERB to DO → Lexkite A2 (want-to-infinitive)
- 103: VERB OBJECT to DO → Lexkite B1 (verb-object-infinitive)
- 105: V-ING (not preceded by 'not') → Lexkite B1 (gerund-subject-object)
- 110: PREP+V-ING → Lexkite B1 (dependent-prepositions-verbs, gerund-subject-object)
- 155: ADVERBIAL CLAUSE: when → Lexkite A2 (when-before-after)
- 162: hope/know/think+CLAUSE (without 'that') → Lexkite B2 (noun-clauses-that-wh)
- 169: POSTMODIFYING PRESENT → Lexkite B2 (participle-clauses)
- 170: PREMODIFYING PAST PARTICIPLE → Lexkite A2 (ing-ed-adjectives-basic)
- 171: POSTMODIFYING PAST PARTICIPLE → Lexkite B2 (reduced-relative)
- 172: NOMINATIVE RELATIVE PRONOUN: who → Lexkite B1 (defining-relative)
- 174: NOMINATIVE RELATIVE PRONOUN: → Lexkite B1 (defining-relative)
- 179: ELLIPTICAL ACCUSATIVE RELATIVE PRONOUN → Lexkite B1 (relative-omit)
- 189: PREPOSITION STRANDING → Lexkite A2 (question-prepositions-end)
- 246: WH- QUESTION: How ...? → Lexkite A2 (how-questions)
- 247: WH- QUESTION: How ADJ/ADV ...? → Lexkite A2 (how-questions)

### CEFR-J A2
- 56: PHRASAL VERBS (V+NP+PARTICLE) → Lexkite B2 (phrasal-verbs-separable)
- 76: PASSIVE: PAST → Lexkite B1 (passive-present-past)
- 114: VERB OBJECT V-ING → Lexkite B1 (verb-object-infinitive)
- 136: MODAL/AUX: need (to) → Lexkite B1 (need-neednt)
- 152: V+that+CLAUSE → Lexkite B1 (reported-statements)
- 157: ADVERBIAL CLAUSE: as → Lexkite B1 (time-clauses)
- 183: COMPOUND RELATIVE PRONOUN: → Lexkite C1 (whatever-however)
- 200: INDIRECT SPEECH: SAY/EXPLAIN/REPORT → Lexkite B1 (reported-statements)
- 202: INDIRECT QUESTION: DECIDE/EXPLAIN/KNOW/LEARN/SEE/UNDERSTAND/WONDER → Lexkite B1 (indirect-questions)
- 206: HAVE/LET/MAKE+NP+INFINITIVE → Lexkite B1 (verb-object-infinitive)

### CEFR-J B1
- 34: ADVERBS OF ATTITUDES: apparently/clearly/fortunately/frankly/unfortunately → Lexkite B2 (sentence-adverbs)
- 87: GET+PAST PARTICIPLE → Lexkite B2 (causative-have-get)
- 99: BE to DO → Lexkite C1 (modal-nuance)
- 213: PARTICIPIAL CONSTRUCTION: PRESENT PARTICIPLE → Lexkite B2 (participle-clauses)

### CEFR-J B2
- 53: do/does DO → Lexkite C1 (emphatic-do)
- 85: PASSIVE: INDIRECT OBJECTS OF GIVE/PASS/SEND/SHOW/TEACH/TELL AS SUBJECTS → Lexkite C1 (passive-advanced)
- 144: AUX+PROGRESSIVE → Lexkite C2 (modal-perfect-continuous)
- 188: WH-EVER → Lexkite C1 (whatever-however)

