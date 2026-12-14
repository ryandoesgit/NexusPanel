========================================================================
NEXUSPANEL — HOW TO RUN (WINDOWS)
========================================================================

FIRST-TIME SETUP (IF RUNNING ON A NEW COMPUTER):
------------------------------------------------------------------------
1. Make sure Node.js is installed from https://nodejs.org.
2. Double-click `install.bat` in this folder.
   It will automatically install all server and client dependencies for you.

------------------------------------------------------------------------
OPTION 1: DOUBLE-CLICK THE BATCH FILE (EASIEST)
------------------------------------------------------------------------
1. Simply double-click `start.bat` in this folder.
2. It will:
   - Start the backend server on port 5000 in its own window.
   - Start the frontend client on port 5173 in its own window.
   - Automatically launch your browser at http://localhost:5173.

To stop the app: Close the two opened command windows.

------------------------------------------------------------------------
OPTION 2: USING WINDOWS COMMAND PROMPT (CMD)
------------------------------------------------------------------------
HOW TO OPEN CMD IN THIS FOLDER:
Click the Address Bar at the top of File Explorer, type `cmd`, and press Enter.

If running commands manually:
1. Open cmd in this folder (or use `cd /d "c:\Users\ryanr\Downloads\NexusPanel-Team"`).
2. Start the backend:
   cd server
   node src/index.js

3. Open a second cmd window, navigate to client, and run:
   cd /d "c:\Users\ryanr\Downloads\NexusPanel-Team\client"
   npm run dev

5. Open your browser and go to:
   http://localhost:5173

------------------------------------------------------------------------
WHAT IS INCLUDED IN THIS COMPLETE STANDALONE PACKAGE:
------------------------------------------------------------------------
This single archive contains the complete, self-contained NexusPanel platform:
- Two-Round Assessment Engine:
    * ROUND 1: 10 MCQ Screening Round with 4 options per question,
      scored out of 10. Minimum qualifying score is 5.0/10.
      Full AI proctoring included: live webcam verification, face detection
      (candidate must remain visible, max 2 faces allowed), strict tab-switch
      and fullscreen-exit prevention, text-to-speech question reading,
      and speech-to-text voice answer input.
    * ROUND 2: Technical Board Room Interview (strictly locked until
      candidate achieves >= 5.0/10 in Round 1).
- Official NexusPanel branding with clean, professional logos across portals.
- Complete pre-populated database (.data/nexuspanel-demo-store.json) with demo
  candidates and questions so the website is immediately usable out of the box.
- All question banks, question generators, and test suites.
- install.bat      -> Automatically installs all server and client dependencies.
- start.bat        -> 1-click launcher for backend + frontend + browser.
- start-server.bat -> 1-click launcher for backend only (Port 5000).
- start-client.bat -> 1-click launcher for frontend only (Port 5173).

Demo Admin Login:
  Email: nexuspanel@gmail.com
  Password: Nullpointers10*

Demo Student Login:
  Email: student@pswb01.local
  Password: Student@123
========================================================================
