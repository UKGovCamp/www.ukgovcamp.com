# Manchester 2027 feedback

The Worker serves /feedback and /feedback/ without JavaScript. The form opens at midnight UK time on 16 January 2027. Other routes use the existing static site.

Organisers with Cloudflare access can use Durable Objects → CampFeedback → Data Studio and select the object named manchester-2027. Read the responses table. There is no public read endpoint. The test Worker uses its own namespace.

Recommendation runs from 0 to 10. Impact ratings run from 1 (very negative) to 5 (very positive). Blank ratings are null. Refer to view.js for the questions. Treat comments as private, untrusted text. Review and remove raw responses when no longer needed.

Run npm run build then npx wrangler dev. To test before the event, pass Date.UTC(2027,0,16) as the third argument to survey locally. Check that a missing score preserves comments, a valid score saves exactly one row on retry, and other pages still load. Never deploy the test clock.
