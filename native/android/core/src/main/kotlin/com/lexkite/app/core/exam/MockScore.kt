package com.lexkite.app.core.exam

import com.lexkite.app.core.skills.Qx
import com.lexkite.app.core.vocab.jsTrim
import com.lexkite.app.core.write.Essay

/**
 * IELTS mock test scoring (#/mock) – port of the pure half of web/js/mock.js (round5, clock, grammarRange, scoreTask2, scoreSpeaking) plus how the
 * section bands are combined. Must give exactly vectors/mock.json (MockVectorsTest). The lexical side comes from [Essay.Analysis] (already verified
 * against vectors/write.json). Writing and speaking bands are estimates for reference, as on the web; pronunciation is never auto-scored.
 * A note is a web Vietnamese source key + vars ([Essay.Line]); the UI renders it through `Tx`.
 */
object MockScore {
    const val HISTORY_MAX = 30
    const val COMPLEX = "which|who|whom|whose|although|though|whereas|while|unless|because|since|if|when|whether|so that|in order to|not only"
    const val PASSIVE = "\\b(is|are|was|were|be|been|being)\\s+\\w+(ed|en)\\b"
    const val FILLERS = "\\b(um+|uh+|er+|erm|ah+|you know|i mean|like)\\b"
    val SKILLS: List<String> = listOf("listening", "reading", "writing", "speaking")

    private fun rx(p: String) = Regex(p, RegexOption.IGNORE_CASE)
    private val complexRx = rx("\\b($COMPLEX)\\b"); private val passiveRx = rx(PASSIVE); private val fillerRx = rx(FILLERS)
    private val sentenceRx = Regex("[^.!?]+[.!?]+"); private val wordRx = Regex("[A-Za-z']+"); private val blankLine = Regex("\\n\\s*\\n")
    private val opinionRx = rx("\\b(I (strongly )?(believe|agree|disagree|would argue)|in my (opinion|view)|this essay will|I am convinced)\\b")
    private val conclusionRx = rx("\\b(in conclusion|to conclude|to sum up|overall,)\\b")
    private val exampleRx = rx("\\b(for example|for instance|such as|a case in point)\\b")

    /** Round to the nearest half band (halves up, like JS Math.round). */
    fun round5(x: Double): Double = Math.floor(x * 2 + 0.5) / 2

    /** `MM:SS` of max(0, s); minutes are not capped at 59. */
    fun clock(s: Double): String {
        val t = Math.max(0.0, s)
        val m = Math.floor(t / 60).toLong().toString().padStart(2, '0')
        val r = Math.floor(t % 60).toLong().toString().padStart(2, '0')
        return "$m:$r"
    }

    class Grammar(val g: Double, val avg: Double, val sd: Double, val cx: Double)

    /** Grammatical range: 5 + complex markers per sentence (> 0.3, > 0.6, > 0.9) + varied sentence length + average 14…30 words + any passive; at most 8.5. */
    fun grammarRange(text: String): Grammar {
        val sents = (sentenceRx.findAll(text).map { it.value }.toList().ifEmpty { listOf(text) }).map { it.jsTrim() }.filter { it.isNotEmpty() }
        val lens = sents.map { wordRx.findAll(it).count() }
        val n = Math.max(1, lens.size)
        val avg = lens.fold(0.0) { a, b -> a + b } / n
        val sd = Math.sqrt(lens.fold(0.0) { a, b -> a + (b - avg) * (b - avg) } / n)
        val cx = complexRx.findAll(text).count().toDouble() / Math.max(1, sents.size)
        var g = 5.0
        if (cx > 0.3) g += 0.5; if (cx > 0.6) g += 0.5; if (cx > 0.9) g += 0.5
        if (sd > 5) g += 0.5; if (avg >= 14 && avg <= 30) g += 0.5; if (passiveRx.containsMatchIn(text)) g += 0.5
        return Grammar(Math.min(8.5, g), avg, sd, cx)
    }

    /** IELTS criteria (their official English names, shown as such on the web). */
    enum class Crit(val label: String) {
        TASK_RESPONSE("Task Response"), COHERENCE("Coherence & Cohesion"), LEXICAL("Lexical Resource"), GRAMMAR("Grammar"),
        FLUENCY("Fluency & Coherence"), PRONUNCIATION("Pronunciation"),
    }

    object K {
        const val T2_SHORT = "Bài có {n} từ – Task 2 cần tối thiểu 250 từ."
        const val T2_PARAS = "Chia 4–5 đoạn: mở bài, 2–3 thân bài, kết bài."
        const val T2_LINK = "Đa dạng từ nối hơn (However, Moreover, As a result…)."
        const val T2_OVERUSED = "Từ lặp nhiều: {list}."
        const val SP_NONE = "Không nhận đủ lời nói để chấm – kiểm tra micro và dùng Chrome/Edge."
        const val SP_SLOW = "Tốc độ {wpm} từ/phút – luyện nói liền mạch hơn (tự nhiên ~110–160)."
        const val SP_FILLERS = "{n} từ đệm (um, uh, like…) – thay bằng “Let me think…”, “That's an interesting question”."
        const val SP_PART2 = "Part 2 nên nói đủ 1,5–2 phút: kể theo trình tự, thêm chi tiết & cảm xúc."
        const val SP_PRON = "Phát âm không chấm được tự động – nghe lại bản ghi để tự đánh giá."
    }

    /** [crit]: criterion → band; null = not auto-scored (the web shows a dash). */
    class Score(val band: Double, val words: Int, val wpm: Int, val crit: Map<Crit, Double?>, val notes: List<Essay.Line>)

    /** Writing Task 2: (Task Response + Coherence + Lexical + Grammar) / 4 to the half band; at most 5 under 150 words, 6 under 250; at least 3. */
    fun scoreTask2(text: String, a: Essay.Analysis): Score {
        val words = a.words
        val paras = text.split(blankLine).count { it.jsTrim().isNotEmpty() }
        var tr = 5.0
        if (words >= 250) tr += 1; if (opinionRx.containsMatchIn(text)) tr += 0.5
        if (conclusionRx.containsMatchIn(text)) tr += 0.5; if (exampleRx.containsMatchIn(text)) tr += 0.5
        val cc = 5 + Math.min(1.5, a.link.size * 0.2) + (if (paras >= 4) 1.0 else if (paras >= 3) 0.5 else 0.0)
        val lr = a.band; val gra = grammarRange(text).g
        var band = round5((Math.min(8.5, tr) + Math.min(8.5, cc) + lr + gra) / 4)
        if (words < 150) band = Math.min(band, 5.0) else if (words < 250) band = Math.min(band, 6.0)
        val notes = ArrayList<Essay.Line>()
        if (words < 250) notes.add(Essay.Line(K.T2_SHORT, mapOf("n" to "$words")))
        if (paras < 4) notes.add(Essay.Line(K.T2_PARAS))
        if (a.link.size < 4) notes.add(Essay.Line(K.T2_LINK))
        if (a.overused.isNotEmpty()) notes.add(Essay.Line(K.T2_OVERUSED, mapOf("list" to a.overused.take(4).joinToString(", ") { "${it.w} (${it.n})" })))
        val crit = linkedMapOf<Crit, Double?>(Crit.TASK_RESPONSE to round5(Math.min(8.5, tr)), Crit.COHERENCE to round5(Math.min(8.5, cc)), Crit.LEXICAL to lr, Crit.GRAMMAR to round5(gra))
        return Score(Math.max(3.0, band), words, 0, crit, notes)
    }

    class Answer(val part: Int, val secs: Double, val text: String)

    /**
     * Speaking: fluency by words per minute (110–175 → 7, ≥ 90 → 6, ≥ 70 → 5, else 4.5; −0.5 when fillers exceed 5 %; +0.5 when Part 2 lasted ≥ 90 s)
     * + Lexical + Grammar, / 3; at most 5 under 150 words; under 15 words → band 0. [lexis] analyses the joined transcript.
     */
    fun scoreSpeaking(answers: List<Answer>, lexis: (String) -> Essay.Analysis): Score {
        val text = answers.joinToString(" ") { it.text }.jsTrim()
        val secs = answers.fold(0.0) { a, b -> a + b.secs }
        val words = Essay.words(text)
        if (words < 15) return Score(0.0, words, 0, emptyMap(), listOf(Essay.Line(K.SP_NONE)))
        val wpm = if (secs > 5) Math.floor(words / (secs / 60) + 0.5).toInt() else 0
        val fillers = fillerRx.findAll(text).count()
        val part2 = answers.any { it.part == 2 && it.secs >= 90 }
        var fc = if (wpm in 110..175) 7.0 else if (wpm >= 90) 6.0 else if (wpm >= 70) 5.0 else 4.5
        if (fillers.toDouble() / words > 0.05) fc -= 0.5; if (part2) fc += 0.5
        val lr = lexis(text).band; val gra = grammarRange(text).g
        var band = round5((Math.min(8.5, fc) + lr + gra) / 3)
        if (words < 150) band = Math.min(band, 5.0)
        val notes = ArrayList<Essay.Line>()
        if (wpm != 0 && wpm < 100) notes.add(Essay.Line(K.SP_SLOW, mapOf("wpm" to "$wpm")))
        if (fillers >= 4) notes.add(Essay.Line(K.SP_FILLERS, mapOf("n" to "$fillers")))
        if (!part2) notes.add(Essay.Line(K.SP_PART2))
        notes.add(Essay.Line(K.SP_PRON))
        val crit = linkedMapOf<Crit, Double?>(Crit.FLUENCY to round5(Math.min(8.5, fc)), Crit.LEXICAL to lr, Crit.GRAMMAR to round5(gra), Crit.PRONUNCIATION to null)
        return Score(Math.max(3.0, band), words, wpm, crit, notes)
    }

    /** Writing band of the mock: Task 2 counts double. */
    fun writing(task1: Double, task2: Double): Double = round5((task1 + 2 * task2) / 3)

    /** Overall band, only when all four skills have a (non-zero) band. */
    fun overall(bands: Map<String, Double>): Double? {
        val got = SKILLS.mapNotNull { k -> bands[k]?.takeIf { it != 0.0 && !it.isNaN() } }
        return if (got.size == SKILLS.size) Qx.overall(got) else null
    }

    /** The `mocks` history: newest first, the last [HISTORY_MAX] kept. */
    fun <T> history(old: List<T>, entry: T): List<T> = (listOf(entry) + old).take(HISTORY_MAX)
}
