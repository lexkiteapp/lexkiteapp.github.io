package com.lexkite.app

import com.lexkite.app.core.exam.MockScore
import com.lexkite.app.core.skills.Qx
import com.lexkite.app.core.skills.SkillsContent
import com.lexkite.app.core.write.Essay
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.double
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** MockScore (core/exam/MockScore.kt) against vectors/mock.json – generated from the real web/js/mock.js + web/js/qengine.js (scripts/native/gen-mock.mjs). */
class MockVectorsTest {
    init { SkillsContent.parse(Json.parseToJsonElement(javaClass.classLoader!!.getResource("skills-pack.json")!!.readText()).jsonObject) } // installs the band consts Qx.bandOf reads
    private val v = Json.parseToJsonElement(javaClass.classLoader!!.getResource("mock.json")!!.readText()).jsonObject
    private fun rows(k: String) = v.getValue(k).jsonArray.map { it.jsonObject }
    private fun JsonObject.s(k: String) = getValue(k).jsonPrimitive.content
    private fun JsonObject.i(k: String) = getValue(k).jsonPrimitive.int
    private fun JsonObject.d(k: String) = getValue(k).jsonPrimitive.double
    /** the given Lexis result of a case as an [Essay.Analysis] (only words, band, link and overused matter here) */
    private fun lexis(c: JsonObject): Essay.Analysis = c.getValue("lexis").jsonObject.let { l ->
        Essay.Analysis(
            words = l.i("words"), sentences = 0, avg = 0.0, sd = 0.0, diversity = 0.0, awl = emptyList(),
            link = l.getValue("link").jsonArray.map { Essay.Count(it.jsonPrimitive.content, 1) }, phrases = emptyList(),
            overused = l.getValue("overused").jsonArray.map { Essay.Count(it.jsonArray[0].jsonPrimitive.content, it.jsonArray[1].jsonPrimitive.int) }, awlRatio = 0.0, band = l.d("band"),
        )
    }
    private fun render(l: Essay.Line) = l.vars.entries.fold(l.key) { s, e -> s.replace("{${e.key}}", e.value) }
    private fun check(name: String, o: JsonObject, g: MockScore.Score) {
        assertEquals(name, o.d("band"), g.band, 0.0); assertEquals(name, o.i("words"), g.words)
        assertEquals(name, o.getValue("crit").jsonObject.map { it.key to it.value.jsonPrimitive.doubleOrNull }, g.crit.map { it.key.label to it.value })
        assertEquals(name, o.getValue("notes").jsonArray.map { it.jsonPrimitive.content }, g.notes.map { render(it) })
    }

    @Test fun constants() {
        val k = v.getValue("consts").jsonObject
        assertEquals(k.s("complex"), MockScore.COMPLEX); assertEquals(k.s("passive"), MockScore.PASSIVE); assertEquals(k.s("fillers"), MockScore.FILLERS)
        assertEquals(k.i("historyMax"), MockScore.HISTORY_MAX)
        assertEquals((40 downTo 11).toList(), MockScore.history((39 downTo 1).toList(), 40))
    }

    @Test fun round5AndClock() {
        for (c in rows("round5")) assertEquals("x ${c["x"]}", c.d("out"), MockScore.round5(c.d("x")), 0.0)
        for (c in rows("clock")) assertEquals("s ${c["s"]}", c.s("out"), MockScore.clock(c.d("s")))
    }

    @Test fun grammar() {
        val cases = rows("grammar"); assertTrue(cases.size >= 11)
        for (c in cases) {
            val o = c.getValue("out").jsonObject; val g = MockScore.grammarRange(c.s("text")); val name = c.s("name")
            assertEquals(name, o.d("g"), g.g, 0.0); assertEquals(name, o.d("avg"), g.avg, 1e-12); assertEquals(name, o.d("sd"), g.sd, 1e-12); assertEquals(name, o.d("cx"), g.cx, 1e-12)
        }
    }

    @Test fun task2() {
        val cases = rows("task2"); assertTrue(cases.size >= 15)
        for (c in cases) check(c.s("name"), c.getValue("out").jsonObject, MockScore.scoreTask2(c.s("text"), lexis(c)))
    }

    @Test fun speaking() {
        val cases = rows("speaking"); assertTrue(cases.size >= 16)
        for (c in cases) {
            val answers = c.getValue("answers").jsonArray.map { it.jsonObject }.map { MockScore.Answer(it.i("part"), it.d("secs"), it.s("text")) }
            val o = c.getValue("out").jsonObject; val g = MockScore.scoreSpeaking(answers) { lexis(c) }
            check(c.s("name"), o, g); assertEquals(c.s("name"), o.i("wpm"), g.wpm)
        }
    }

    @Test fun combine() {
        for (c in rows("writing")) assertEquals("t1 ${c["t1"]} t2 ${c["t2"]}", c.d("out"), MockScore.writing(c.d("t1"), c.d("t2")), 0.0)
        val cases = rows("overall"); assertTrue(cases.size >= 10)
        for (c in cases) {
            val bands = c.getValue("bands").jsonObject.mapValues { it.value.jsonPrimitive.double }
            assertEquals("$bands", c.getValue("out").takeUnless { it is JsonNull }?.jsonPrimitive?.double, MockScore.overall(bands))
        }
        for ((skill, t) in v.getValue("band").jsonObject) t.jsonArray.forEachIndexed { raw, b -> assertEquals("$skill $raw", b.jsonPrimitive.double, Qx.bandOf(raw, skill), 0.0) }
    }
}
