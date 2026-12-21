package com.lexkite.app

import com.lexkite.app.core.exam.ExamScale
import com.lexkite.app.core.sync.Js
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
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

/** ExamScale (core/exam/ExamScale.kt) against vectors/exam-scale.json – generated from the real web/js/toeic.js + web/js/toefl.js (scripts/native/gen-exam-scale.mjs). */
class ExamScaleVectorsTest {
    private val v = Json.parseToJsonElement(javaClass.classLoader!!.getResource("exam-scale.json")!!.readText()).jsonObject
    private val toeic = v.getValue("toeic").jsonObject
    private val toefl = v.getValue("toefl").jsonObject
    private fun JsonObject.rows(k: String) = getValue(k).jsonArray.map { it.jsonObject }
    private fun JsonObject.i(k: String) = getValue(k).jsonPrimitive.int
    private fun JsonObject.d(k: String) = getValue(k).jsonPrimitive.double
    private fun canon(e: JsonElement?) = Js.stringify(e, sortKeys = true)
    private fun doubles(o: JsonObject) = o.mapValues { it.value.jsonPrimitive.double }

    @Test fun constants() {
        assertEquals(toeic.i("min"), ExamScale.TOEIC_MIN); assertEquals(toeic.i("max"), ExamScale.TOEIC_MAX); assertEquals(toeic.i("step"), ExamScale.TOEIC_STEP)
        assertEquals(toeic.i("celebrate"), ExamScale.TOEIC_CELEBRATE); assertEquals(toeic.i("keep"), ExamScale.TOEIC_KEEP); assertEquals(toefl.i("keep"), ExamScale.TOEFL_KEEP)
        assertEquals(toefl.getValue("sections").jsonArray.map { it.jsonPrimitive.content }, ExamScale.SECTIONS)
        assertEquals(toefl.getValue("BAND").jsonArray.map { it.jsonArray[0].jsonPrimitive.double to it.jsonArray[1].jsonPrimitive.double }, ExamScale.BAND)
        assertEquals(toefl.getValue("B120").jsonObject.entries.associate { it.key.toDouble() to it.value.jsonPrimitive.int }, ExamScale.B120)
    }

    @Test fun toeicScaled() {
        val cases = toeic.rows("raw") + toeic.rows("odd"); assertTrue(cases.size > 100)
        for (c in cases) assertEquals("${c["right"]}/${c["total"]}", c.i("out"), ExamScale.toeicScaled(c.i("right"), c.i("total")))
    }

    @Test fun toeicFinish() {
        val cases = toeic.rows("finish"); assertTrue(cases.size >= 8)
        for (c in cases) {
            val name = c.getValue("name").jsonPrimitive.content; val o = c.getValue("out").jsonObject
            val l = c.getValue("L").jsonArray.map { it.jsonPrimitive.int }; val r = c.getValue("R").jsonArray.map { it.jsonPrimitive.int }
            val g = ExamScale.toeicFinish(c.getValue("game").jsonObject, c.i("n"), l[0], l[1], r[0], r[1], c.getValue("at").jsonPrimitive.long)
            assertEquals(name, listOf(o.i("ls"), o.i("rs"), o.i("total")), listOf(g.ls, g.rs, g.total))
            assertEquals(name, o.getValue("celebrate").jsonPrimitive.boolean, g.celebrate)
            assertEquals(name, canon(o.getValue("game")), canon(g.game))
        }
    }

    @Test fun toeflBands() {
        val cases = toefl.rows("band"); assertTrue(cases.size > 100)
        for (c in cases) assertEquals("pct ${c["pct"]}", c.d("out"), ExamScale.bandEst(c.d("pct")), 0.0)
        for (c in toefl.rows("halfUp")) assertEquals("x ${c["x"]}", c.d("out"), ExamScale.halfUp(c.d("x")), 0.0)
        for (c in toefl.rows("best")) {
            val prev = c.getValue("prev").takeUnless { it is JsonNull }?.jsonPrimitive?.double
            assertEquals("best ${c["prev"]} ${c["pct"]}", c.i("out"), ExamScale.toeflBest(prev, c.d("pct")))
        }
    }

    @Test fun toeflMock() {
        val cases = toefl.rows("mock"); assertTrue(cases.size >= 10)
        for (c in cases) {
            val name = c.getValue("name").jsonPrimitive.content; val o = c.getValue("out").jsonObject; val at = c.getValue("at").jsonPrimitive.long
            val seed = c.getValue("game").jsonObject
            // the long stored list is described by {toeflMockCount, firstAt}: one run a day, oldest first (gen-exam-scale.mjs `old`)
            val game = seed["toeflMockCount"]?.let { n ->
                val first = seed.getValue("firstAt").jsonPrimitive.long
                JsonObject(mapOf("toeflMock" to JsonArray(List(n.jsonPrimitive.int) { i -> JsonObject(mapOf("set" to JsonPrimitive(1), "at" to JsonPrimitive(first + i * 86_400_000L))) })))
            } ?: seed
            val tasks = c.getValue("tasks").jsonObject.mapValues { e -> e.value.jsonArray.map { it.jsonPrimitive.double } }
            val g = ExamScale.toeflMock(game, c.i("set"), tasks, at)
            assertEquals(name, doubles(o.getValue("pcts").jsonObject), g.pcts)
            assertEquals(name, doubles(o.getValue("bands").jsonObject), g.bands)
            assertEquals(name, o.d("total"), g.total, 0.0); assertEquals(name, o.i("scale"), g.scale)
            assertEquals(name, o.getValue("weak").jsonPrimitive.content, g.weak)
            assertEquals(name, canon(o.getValue("rec")), canon(g.rec))
            val stored = g.game.getValue("toeflMock").jsonArray
            assertEquals(name, o.i("count"), stored.size)
            assertEquals(name, o.getValue("first").jsonPrimitive.long, stored[0].jsonObject.getValue("at").jsonPrimitive.long)
            assertEquals(name, canon(g.rec), canon(stored.last()))
        }
    }
}
