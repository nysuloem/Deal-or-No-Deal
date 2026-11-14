# Balanced stage and two-player scoring

The 26 stage models are grouped left-to-right by blue (9), red (9) and white (8) across the staggered rows. This replaces the earlier three-white-dress allocation. Reveal footage follows the dress colour of the selected case.

Two players compete on the dollar difference: accepted deal minus their own final case value. A $30,000 deal with $5,000 inside scores +$25,000; a $50,000 deal with $40,000 inside scores +$10,000. The first player wins despite the lower payout. A player who keeps their case scores zero. If both differences are negative, the higher difference wins; equal differences share the win. Accepted counteroffers count at the amount actually accepted.

The winner stays hidden until both own cases have been revealed, including rooms saved under the previous rules. The closing screen shows both payouts, case values and signed differences. Host narration explains the rule and announces the winning difference after the last reveal. Solo games and games with three or more players retain highest-payout scoring.

Validation: 45 automated tests, server-rendered result screen checks for two and three players, and production Vite build. Coverage includes lower payouts winning, negative differences, kept cases, ties, cent precision, concealed winners, automatic ending and dress continuity.
