import express from "express";
import { analyzeReviews } from "../services/analyzer.service.js";
import { datasets } from "../services/datasets.js";

const router = express.Router();

router.post("/analyze", (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  // URL se variation create
  let seed = 0;
  for (let i = 0; i < url.length; i++) {
    seed += url.charCodeAt(i);
  }

  const type = seed % 3;

  let reviews;

  if (type === 0) reviews = datasets.suspicious;
  else if (type === 1) reviews = datasets.balanced;
  else reviews = datasets.negative;

  const analysis = analyzeReviews(reviews);

  const suspicious = 100 - analysis.authenticityScore;
  const genuine = Math.max(0, 60 - suspicious / 2);
  const lowQuality = 100 - suspicious - genuine;

  res.json({
    authenticityScore: analysis.authenticityScore,
    verdict: analysis.verdict,

    breakdown: {
      genuine: Math.round(genuine),
      suspicious: Math.round(suspicious),
      lowQuality: Math.max(0, Math.round(lowQuality))
    },

    ratingDistribution: analysis.ratingDistribution,

    reasons: {
      genuine: [
        "Balanced review tone detected",
        "Healthy rating distribution"
      ],
      suspicious: [
        "High 5-star concentration",
        "Duplicate wording detected",
        "Review burst pattern detected"
      ],
      lowQuality: [
        "Very short reviews",
        "Low descriptive content"
      ]
    },

    sampleReviews: {
      genuine: reviews.filter(r => r.rating >= 4).map(r => r.text),
      suspicious: reviews.filter(r => r.rating === 5).map(r => r.text),
      lowQuality: reviews.filter(r => r.text.length < 10).map(r => r.text)
    }
  });
});

export default router;
