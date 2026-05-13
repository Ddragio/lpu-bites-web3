# Project Synopsis: LPU Bites
## AI-Powered Campus Food Hygiene & Discovery Platform

---

### 1. Introduction
**LPU Bites** is a modern, full-stack web platform designed specifically for the Lovely Professional University (LPU) campus. With dozens of food vendors spread across multiple food courts, maintaining transparency regarding food hygiene and quality can be challenging. LPU Bites solves this by combining community-driven reviews with an automated, AI-powered hygiene inspection pipeline.

### 2. Problem Statement
* **Lack of Transparency**: Students and faculty often lack real-time information about the hygiene standards of campus food outlets.
* **Manual Inspections**: Traditional health inspections are time-consuming and infrequent.
* **Discovery Difficulty**: Navigating large campus food courts to find specific cuisines, open hours, and highly-rated food is difficult for new students.

### 3. Proposed Solution
LPU Bites acts as a central hub for campus dining. It features an interactive map of all campus food zones and provides detailed profiles for over 40 real food outlets. The core innovation is the **AI Hygiene Scanner**, which allows vendors to upload photos of their stalls to be instantly analyzed by Google's Gemini AI. The AI grades the cleanliness, staff appearance, and food safety, providing an automated and unbiased hygiene score.

### 4. Key Features
* **Interactive Campus Map**: A digital map allowing users to filter outlets by zone (Food Court 1-5), operating hours, and hygiene scores.
* **AI-Automated Hygiene Audits**: 
  * Vendors upload daily photos of their kitchens, counters, and staff.
  * The backend utilizes the **Gemini 2.5 Flash AI Model** to analyze the images.
  * The AI generates a comprehensive JSON report highlighting "good factors" (e.g., covered food, clean surfaces), "bad factors," and assigns an overall grade (A-F).
* **Role-Based Access Control (RBAC)**:
  * **Student/Faculty**: Can view outlets, write detailed reviews (taste, portion size, packaging), and save favorite locations.
  * **Vendor**: Accesses a dedicated dashboard to monitor their outlet's performance, submit new photos for AI analysis, and respond to community feedback.
  * **Admin**: Manages the AI Queue. Admins manually review flagged AI inspections and have the final authority to approve or reject hygiene scores before they are published to the public.
* **Modern "Glassmorphic" UI**: A premium, highly responsive user interface featuring dynamic animations, frosted glass effects, and a custom color palette.

### 5. Technology Stack
* **Frontend (User Interface)**:
  * React.js (built with Vite)
  * TypeScript for type safety
  * Zustand for global state management and persistent local storage
  * React Router for navigation
  * Pure CSS with custom CSS variables (No external UI libraries)
* **Backend (API & AI Processing)**:
  * Node.js & Express.js
  * Multer for handling multipart/form-data (image uploads)
  * Google Gemini API (`gemini-2.5-flash`) for computer vision and prompt engineering.
* **Database Layer**:
  * Currently utilizing structured Mock Data and Zustand `persist` middleware for immediate state retention.
  * *Architecture is pre-configured for an upcoming migration to MongoDB (MERN Stack).*

### 6. Future Scope
* **Database Integration**: Full migration to MongoDB Atlas to support thousands of concurrent student accounts and live review streams.
* **Real-time Notifications**: WebSockets (Socket.io) integration for instant alerts when a vendor receives a new rating or fails a hygiene check.
* **Mobile Application**: Porting the React web app to React Native for dedicated iOS and Android mobile experiences.
