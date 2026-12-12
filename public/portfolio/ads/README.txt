Meta ads creatives danna folder eka meka.

1. Image (.jpg / .png / .webp) hari video (.mp4) file eka me folder ekata danna.
   Namata spaces nathuwa danna, udaharanayak: course-launch.webp, offer-reel.mp4

2. src/config/portfolio.ts file eke metaAds list eke ad ekata media eka set karanna:

   Image ekak nam:
     media: { type: "image", src: "/portfolio/ads/course-launch.webp", alt: "Course launch ad" },

   Video ekak nam:
     media: { type: "video", src: "/portfolio/ads/offer-reel.mp4", alt: "Offer reel" },

3. aspect eka creative eke size ekata gelapenna danna: "1:1", "4:5", "9:16" hari "16:9".
4. title, client, objective, platforms, summary wenas karala isDemo: false danna.
