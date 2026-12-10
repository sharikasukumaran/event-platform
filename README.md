# Event Management and Registration Platform

A full-stack web application for creating and managing events and handling participant registrations.

## Technology Stack
- Frontend: React
- Backend: Python, Django REST Framework
- Database: PostgreSQL

venv
djangorestframework
postgress-driver-psychopg(connection)
simplejwt-future-token based authentication
django-cors-headers-for connectiong to react


1. Organization authentication — signup, login, logout, and organization-level data security.
2. Event creation — event details, date, time, venue, and basic media.
3. Organization dashboard — event counts, upcoming events, and recent registrations.
4. Landing page builder — sections, content, colors, ordering, and preview.
5. Registration form builder — custom fields, required/optional settings, and validation.
6. Ticket categories — ticket quantities, capacity, and registration dates.
7. Publishing — public event URL and publish/unpublish controls.
8. Participant registration — public form submission and confirmation.
9. Event management — participant list, search, filters, statistics, and CSV export.

python -m pip install Pillow
Your Django project uses ImageField for the event banner and logo, but the Pillow library is not installed in your virtual environment.

oxlink 
Eslink
scaffolding project

npm create vite@latest . -- --template react
npm install
npm run dev
• . (the dot): Instead of creating a new subfolder, the . told Vite to generate all the files directly inside your current directory (client).
• -- --template react: Automatically selected the React framework template without asking you to pick a framework from the menu.

check files inside the client after react run


JSX stands for JavaScript XML—it is a syntax extension for JavaScript that lets you write HTML-like code directly inside your JavaScript files.


