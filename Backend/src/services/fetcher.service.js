import puppeteer from "puppeteer";

export async function fetchAmazonReviews(productUrl) {
  const browser = await puppeteer.launch({
    headless: false, // hackathon demo ke liye false rakho (visible browser)
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const page = await browser.newPage();

  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0 Safari/537.36"
  );

  await page.goto(productUrl, { waitUntil: "networkidle2" });

  // Reviews page pe redirect karo
  await page.evaluate(() => {
    const reviewsLink = document.querySelector('a[data-hook="see-all-reviews-link-foot"]');
    if (reviewsLink) reviewsLink.click();
  });

  await page.waitForTimeout(4000);

  const reviews = await page.evaluate(() => {
    const reviewElements = document.querySelectorAll('[data-hook="review"]');
    const data = [];

    reviewElements.forEach((el) => {
      const text = el.querySelector('[data-hook="review-body"] span')?.innerText;
      const ratingText = el.querySelector('[data-hook="review-star-rating"] span')?.innerText;

      if (text && ratingText) {
        const rating = parseInt(ratingText.split(" ")[0]);
        data.push({ text, rating });
      }
    });

    return data;
  });

  await browser.close();

  return reviews;
}
