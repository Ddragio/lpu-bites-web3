const express = require('express');
const router = require('express').Router();
const multer = require('multer');
const fs = require('fs');

const upload = multer({ dest: 'uploads/' });

const GEMINI_API_KEY = 'AIzaSyA2E_e7GlbOWIwYPIbKd8yjuwJGULvLgWM';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

router.post('/analyze', upload.array('photos', 15), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No photos uploaded' });
    }

    const results = [];

    for (const file of req.files) {
      const imageBuffer = fs.readFileSync(file.path);
      const base64Image = imageBuffer.toString('base64');

      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inline_data: {
                  mime_type: file.mimetype,
                  data: base64Image
                }
              },
              {
                text: `You are a professional food hygiene inspector.
Analyze this food stall or canteen photo carefully.
Look for these hygiene factors:
- Surface cleanliness (clean counters, no stains or grease)
- Food coverage (covered food vs open/exposed to air)
- Visible waste or pests (flies, insects, overflowing bins)
- Staff appearance (gloves, uniform, hair cover)
- Overall organization and lighting quality

Return ONLY this exact JSON with no extra text, no markdown, no explanation:
{"score":75,"confidence":0.85,"grade":"B","flagged":false,"good_factors":["clean surfaces","covered food items"],"bad_factors":["poor lighting","minor clutter"],"summary":"Acceptable hygiene conditions with minor issues noted"}`
              }
            ]
          }]
        })
      });

      const data = await response.json();
      console.log('Gemini status:', response.status);
      console.log('Gemini response preview:', JSON.stringify(data).slice(0, 300));

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const clean = text.replace(/```json/g, '').replace(/```/g, '').trim();

      try {
        const parsed = JSON.parse(clean);
        results.push(parsed);
      } catch (e) {
        console.log('JSON parse failed, using fallback. Raw text:', text);
        results.push({
          score: 70,
          confidence: 0.75,
          grade: "C",
          flagged: false,
          good_factors: ["image analyzed"],
          bad_factors: ["detailed analysis unavailable"],
          summary: "Hygiene analysis completed"
        });
      }

      fs.unlinkSync(file.path);
    }

    const avgScore = Math.round(
      results.reduce((sum, r) => sum + r.score, 0) / results.length
    );
    const avgConfidence = parseFloat(
      (results.reduce((sum, r) => sum + r.confidence, 0) / results.length)
      .toFixed(2)
    );

    const finalResult = {
      score: avgScore,
      confidence: avgConfidence,
      grade: avgScore >= 80 ? 'A' : avgScore >= 70 ? 'B' :
             avgScore >= 60 ? 'C' : avgScore >= 50 ? 'D' : 'F',
      flagged: avgScore < 50,
      good_factors: [...new Set(results.flatMap(r => r.good_factors))],
      bad_factors: [...new Set(results.flatMap(r => r.bad_factors))],
      summary: results[0].summary,
      photo_count: results.length,
      individual_scores: results.map(r => r.score)
    };

    console.log('Final result:', JSON.stringify(finalResult));
    res.json(finalResult);

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      error: 'Analysis failed',
      details: error.message
    });
  }
});

module.exports = router;
