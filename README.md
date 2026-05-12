# From Scroll to Pages

This is a web-based HCI research prototype for comparing two interface modes for reading long ChatGPT-style responses:

- Continuous Scroll UI
- Page-Based UI

The prototype is not a real chatbot. It uses local TypeScript data to present controlled experiment texts and collect participant responses and navigation logs.

## How to Run

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

For a production build:

```bash
npm run build
```

## Experimental Conditions

The app uses a within-subject design. Each participant completes both conditions.

- Order A: Scroll UI with Text A, then Page UI with Text B
- Order B: Page UI with Text A, then Scroll UI with Text B

The researcher can choose Order A, choose Order B, or randomly assign the order from the welcome screen.

## What Data Is Collected

The exported JSON includes:

- Participant information
- Assigned condition order
- Reading time per condition
- Comprehension answers and automatic scoring for multiple-choice items
- Location memory answers and correctness
- Re-finding task responses, timing, and correctness
- Post-condition survey responses
- Final comparison survey responses
- Scroll logs: event count, total scroll distance, max depth, and timestamped positions
- Page logs: page changes, pages visited, time spent per page, and navigation timestamps

## Exporting Results

After the participant completes both conditions and the final survey, use the **Download JSON Results** button.

The filename format is:

```text
participant-[participantID]-results.json
```
