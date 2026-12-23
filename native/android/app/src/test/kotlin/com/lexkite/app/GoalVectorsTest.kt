package com.lexkite.app

import com.lexkite.app.core.exam.Goal
import com.lexkite.app.core.exam.GoalPlan
import com.lexkite.app.core.write.Essay
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.double
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.long
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.TimeZone

/** GoalPlan (core/exam/GoalPlan.kt) against vectors/goal.json – generated from the real web/js/goal.js + core.js (scripts/native/gen-goal.mjs, TZ=UTC). */
class GoalVectorsTest {
    private val v = Json.parseToJsonElement(javaClass.classLoader!!.getResource("goal.json")!!.readText()).jsonObject
    private val utc = TimeZone.getTimeZone("UTC")
    private val now = v.getValue("now").jsonPrimitive.long
    private val consts = v.getValue("consts").jsonObject
    private fun rows(k: String) = v.getValue(k).jsonArray.map { it.jsonObject }
    private fun JsonObject.s(k: String) = getValue(k).jsonPrimitive.content
    private fun JsonObject.i(k: String) = getValue(k).jsonPrimitive.int
    private fun JsonObject.d(k: String) = getValue(k).jsonPrimitive.double
    private fun goal(g: JsonObject) = Goal(g.s("exam"), g.d("target"), g.s("date"))
    private fun mocks(state: JsonObject): List<JsonElement> = (state["mocks"] as? JsonArray) ?: emptyList()
    private fun render(l: Essay.Line?) = l?.vars?.entries?.fold(l.key) { s, e -> s.replace("{${e.key}}", e.value) } ?: ""

    @Test fun constants() {
        val exams = listOf("ielts", "ieltsgt", "toeic", "toefl", "general")
        assertEquals(exams.toSet(), consts.getValue("SCALE").jsonObject.keys)
        for (e in exams) {
            val sc = GoalPlan.SCALE.getValue(e)
            assertEquals(e, consts.getValue("SCALE").jsonObject.getValue(e).jsonArray.map { it.jsonPrimitive.double }, listOf(sc.step, sc.min, sc.max, sc.default, sc.maxHours))
            assertEquals(e, consts.getValue("SPLIT").jsonObject.getValue(e).jsonObject.map { it.key to it.value.jsonPrimitive.double }, GoalPlan.SPLIT.getValue(e).toList())
            assertEquals(e, consts.getValue("hours").jsonObject.d(e), GoalPlan.hours(e, if (e == "toeic") 100.0 else 1.0), 0.0)
            assertEquals(e, consts.getValue("pathFor").jsonObject.s(e), GoalPlan.pathFor(e)); assertEquals(e, consts.getValue("mockHref").jsonObject.s(e), GoalPlan.mockHref(e))
            assertEquals(e, consts.getValue("NAME").jsonObject.s(e), GoalPlan.NAME[e])
        }
        assertEquals(consts.getValue("UNIT").jsonObject.map { it.key to it.value.jsonPrimitive.int }, GoalPlan.UNIT.toList())
        assertEquals(consts.getValue("CEFR").jsonArray.map { it.jsonPrimitive.content }, GoalPlan.CEFR)
    }

    @Test fun current() {
        val cases = rows("current"); assertTrue(cases.size >= 60)
        for (c in cases) {
            val st = c.getValue("state").jsonObject
            assertEquals("${c.s("name")} ${c.s("exam")}", c.d("out"), GoalPlan.current(c.s("exam"), st["settings"], st["game"], mocks(st)), 0.0)
        }
    }

    @Test fun weekly() {
        val cases = rows("weekly"); assertTrue(cases.size >= 100)
        for (c in cases) {
            val g = goal(c.getValue("g").jsonObject); val o = c.getValue("out").jsonObject; val name = "${g.exam} ${g.target} ${g.date} cur ${c["cur"]}"
            val wl = GoalPlan.weeksLeft(g, now, utc); assertEquals(name, c.d("weeksLeft"), wl, 0.0)
            val w = GoalPlan.weeklyTargets(g, c.d("cur"), wl)
            assertEquals(name, o.d("hrs"), w.hrs, 0.0); assertEquals(name, o.d("gap"), w.gap, 0.0)
            assertEquals(name, o.getValue("t").jsonObject.map { it.key to it.value.jsonPrimitive.int }, w.t.toList())
        }
    }

    @Test fun thisWeek() {
        val cases = rows("thisWeek"); assertTrue(cases.size >= 5)
        for (c in cases) {
            val o = c.getValue("out").jsonObject; val w = GoalPlan.thisWeek(c.getValue("days"), c.getValue("now").jsonPrimitive.long, utc)
            assertEquals(c.s("name"), o.i("dow"), w.dow)
            assertEquals(c.s("name"), o.getValue("out").jsonObject.map { it.key to it.value.jsonPrimitive.double }, w.out.toList())
        }
    }

    @Test fun readiness() {
        val cases = rows("readiness"); assertTrue(cases.size >= 19)
        for (c in cases) {
            val name = c.s("name"); val g = goal(c.getValue("g").jsonObject); val st = c.getValue("state").jsonObject; val o = c.getValue("out").jsonObject
            val cur = GoalPlan.current(g.exam, st["settings"], st["game"], mocks(st)); assertEquals(name, c.d("cur"), cur, 0.0)
            val wl = GoalPlan.weeksLeft(g, now, utc); assertEquals(name, c.d("weeksLeft"), wl, 0.0)
            val w = GoalPlan.weeklyTargets(g, cur, wl); assertEquals(name, c.d("hrs"), w.hrs, 0.0)
            val r = GoalPlan.readiness(g, cur, wl, w.hrs, st["settings"], st["game"], mocks(st), now, utc)
            val raw = o.getValue("raw").jsonObject
            assertEquals(name, o.getValue("real").jsonPrimitive.boolean, r.real); assertEquals(name, o.i("pct"), r.pct)
            assertEquals(name, listOf(raw.d("cur"), raw.d("mn"), raw.d("mx"), raw.d("tg")), listOf(r.cur, r.min, r.max, r.target)); assertEquals(name, raw.getValue("toeic").jsonPrimitive.boolean, r.toeic)
            assertEquals(name, o.s("weakK"), r.weakK)
            assertEquals(name, o.s("chip"), "${r.examName} · ${GoalPlan.K.TARGET} ${r.targetLabel}")
            assertEquals(name, listOf(o.s("cur"), o.s("target"), o.s("of")), listOf(r.curLabel, r.targetLabel, r.ofLabel))
            assertEquals(name, listOf(o.s("pctL"), o.s("days"), o.s("hrs"), o.s("emptyCta")), listOf(render(r.pctLine), render(r.days), render(r.hours), render(r.emptyCta)))
            assertEquals(name, o.s("emptyHref"), r.emptyHref)
            val sk = o.getValue("skills").jsonArray.map { it.jsonObject }; assertEquals(name, sk.map { it.s("k") }, r.skills.map { it.k })
            for ((x, s) in sk.zip(r.skills)) {
                val at = "$name ${s.k}"
                assertEquals(at, x.d("v"), s.v, 0.0); assertEquals(at, x.i("top"), s.top); assertEquals(at, x.s("band"), s.band?.let { render(it) } ?: s.score)
                assertEquals(at, x.getValue("weak").jsonPrimitive.boolean, s.weak); assertEquals(at, x.s("status"), render(s.status)); assertEquals(at, x.s("href"), s.href)
                assertEquals(at, x.getValue("bars").jsonArray.map { it.jsonPrimitive.int }, s.bars)
            }
            val drill = o.getValue("drill")
            if (drill is JsonNull) assertEquals(name, null, r.drillSkill) else {
                val d = r.drillSkill!!
                assertEquals(name, drill.jsonObject.s("title"), GoalPlan.K.DRILL.replace("{s}", d.name)); assertEquals(name, drill.jsonObject.s("href"), d.href)
            }
            val mock = o.getValue("mock").jsonObject
            assertEquals(name, listOf(mock.s("title"), mock.s("sub"), mock.s("href")), listOf(render(r.mockTitle), render(r.days), r.mockHref))
        }
    }
}
