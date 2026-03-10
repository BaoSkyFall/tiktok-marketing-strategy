### Product Requirements Document: TikTok Channel Strategy Analyzer

**1. Product Overview**
A web application designed for marketing professionals and students to reverse-engineer successful TikTok channels. By pasting specific video links from a target channel, the app uses Gemini AI to analyze the video content, extract core keywords, and provide actionable guidance on how to replicate that channel's success.

**2. Target Audience**

* Marketing students analyzing social media trends.
* Content creators looking for data-backed strategies to grow their own channels.
* Social media managers conducting competitor research.

**3. User Flow (How it works)**

1. **Input:** The user pastes up to 5 specific TikTok video links from a single target channel into the app.
2. **Processing (Behind the scenes):** * The app temporarily downloads the video files.
* It sends these files securely to the Gemini AI using a hidden system key (`.env`).


3. **Analysis:** Gemini watches the videos and analyzes the visuals, audio, hooks, and pacing.
4. **Output:** The user is presented with an easy-to-read dashboard showing:
* **Core Keywords:** The main topics and SEO terms the channel targets.
* **Content Strategy:** What makes the videos work (e.g., "Fast pacing in the first 3 seconds," "Educational yet funny tone").
* **Actionable Guidance:** A step-by-step blueprint on how to build a similar channel.



**4. Core Features**

* **Link Input Form:** A simple UI to paste multiple TikTok URLs at once.
* **AI Analysis Engine:** Integration with Gemini to process video files and generate marketing insights.
* **Results Dashboard:** Clean presentation of the keywords and content blueprint.
* **Analysis History:** Users can log in and view their previously analyzed channels and saved blueprints.

**5. Tech Stack (The Tools)**

* **Frontend & Backend:** Next.js (Handles both the user interface and the server-side logic, like securely holding the Gemini API key).
* **Database & Authentication:** Supabase (Stores user accounts and saves past analysis results).
* **AI Engine:** Google Gemini (Handles the heavy lifting of watching and understanding the videos).

**6. Out of Scope (What we are NOT doing right now)**

* Automatically scanning a creator's entire profile (users must provide specific links).
* Directly posting videos to TikTok.
* User-provided API keys (the app handles all AI costs and keys internally).

