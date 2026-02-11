export function analyzeReviews(reviews) {
  const total = reviews.length;

  const fiveStarCount = reviews.filter(r => r.rating === 5).length;
  const oneStarCount = reviews.filter(r => r.rating === 1).length;

  const fiveStarRatio = fiveStarCount / total;
  const avgReviewLength =
    reviews.reduce((acc, r) => acc + r.text.length, 0) / total;

  const duplicateTexts =
    new Set(reviews.map(r => r.text)).size !== reviews.length;

  let suspicion = 0;

  if (fiveStarRatio > 0.7) suspicion += 25;
  if (avgReviewLength < 25) suspicion += 20;
  if (duplicateTexts) suspicion += 20;
  if (oneStarCount > total * 0.5) suspicion += 15;

  if (suspicion > 90) suspicion = 90;

  const authenticityScore = 100 - suspicion;

  let verdict = "Mostly Genuine";
  if (authenticityScore < 40) verdict = "Likely Manipulated";
  else if (authenticityScore < 70) verdict = "Mixed Reviews";

  const ratingDistribution = {};

  for (let i = 1; i <= 5; i++) {
    const count = reviews.filter(r => r.rating === i).length;
    ratingDistribution[i] = Math.round((count / total) * 100);
  }

  return {
    authenticityScore,
    verdict,
    ratingDistribution
  };
}
