# Harshad Gupta - Professional Portfolio Website

A premium, fully responsive, and highly secure personal portfolio website designed for Harshad Gupta, representing his multidisciplinary expertise as a UI/UX Designer, Web Developer, and Application Developer.

## Features

- **Multidisciplinary Showcase**: Seamlessly integrates UI/UX layouts, web applications, and mobile interfaces.
- **Premium Aesthetics**: High-contrast modern interface with custom grid overlay graphics and an interactive canvas particle background.
- **Light & Dark Mode**: Persistent theme selection stored in the visitor's browser (`localStorage`).
- **Responsive Architecture**: Fluid layout systems tested down to 375px mobile viewports.
- **Interactive Modals**: In-depth, clean case study displays for EasyTracker and LeadFlow.
- **Project Filtering**: Fast, client-side category filtering (All, UI/UX, Web, App).
- **Secure Contact Form**:
  - Connected to a Node.js + Express backend endpoint.
  - Implements **Rate Limiting** (max 5 requests per 15 minutes per IP).
  - Uses **Helmet** for secure HTTP headers.
  - Input validation, trimming, sanitization, and length limits.
  - Hidden **Honeypot** input for bot protection.
  - Integrates **Nodemailer** to dispatch submissions securely with visitor `Reply-To` headers.

---

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6)
- **Backend**: Node.js, Express.js
- **Email Dispatch**: Nodemailer
- **Security**: Helmet, Express-Rate-Limit, CORS

---

## Folder Structure

```text
portfolio/
│
├── public/
│   ├── index.html
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   ├── js/
│   │   └── main.js
│   ├── assets/
│   │   └── resume/
│   │       └── Harshad Gupta.pdf  <-- Your real resume PDF
│   ├── robots.txt
│   └── sitemap.xml
│
├── routes/
│   └── contact.js
│
├── server.js
├── package.json
├── .env
├── .env.example
└── README.md
```

---

## Installation & Setup

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v16+ recommended).

### 1. Install Dependencies

In the root directory of the project, run:

```bash
npm install
```

### 2. Configure Environment Variables

Create a copy of `.env.example` and name it `.env`:

```bash
cp .env.example .env
```

Open `.env` and fill out your SMTP mail settings:

```env
PORT=3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
CONTACT_RECEIVER_EMAIL=harshadgupta66@gmail.com
```

> [!IMPORTANT]
> Never commit your `.env` file containing secrets to public Git repositories. The `.gitignore` file should exclude `.env`.

### 3. Run Locally

Start the server using:

```bash
npm start
```

The website will be available at [http://localhost:3000](http://localhost:3000).

---

## Gmail SMTP App Password Guide

If you are using Gmail to send emails (`smtp.gmail.com`), Google requires you to configure an **App Password** rather than your regular account password:

1. Go to your [Google Account settings](https://myaccount.google.com/).
2. Navigate to **Security**.
3. Under *How you sign in to Google*, ensure **2-Step Verification** is enabled.
4. Click on **2-Step Verification**, scroll to the bottom, and select **App passwords**.
5. Select **Mail** and **Other (Custom name)** (e.g., "Portfolio Website").
6. Click **Generate** and copy the 16-character code.
7. Paste this code into the `SMTP_PASS` field inside your `.env` file.

---

## Maintenance & Updates

### How to Replace the Resume PDF
1. Save your new resume PDF file as `Harshad Gupta.pdf`.
2. Move it to the `public/assets/resume/` directory, overwriting the file.
3. If you want to rename the file (e.g. `Harshad_Gupta_Resume.pdf`), place it in `public/assets/resume/` and update references in `public/index.html` (search for `Harshad%20Gupta.pdf`).

### How to Add New Projects
1. Open `public/index.html` and locate the `<div class="projects-grid">` container.
2. Duplicate one of the existing project card structures:
   ```html
   <div class="project-card" data-category="web-dev">
     <!-- Card content -->
   </div>
   ```
3. Update the `data-category` attribute (`ui-ux`, `web-dev`, or `app-dev`), name, role, details, and actions.
