# Event Management and Registration Platform

A web application that allows organizations to create, publish, and manage events. Participants can view public events, register, and receive a unique registration confirmation.

## Technologies Used

- Frontend: React.js, HTML, CSS, JavaScript
- Backend: Python, Django, Django REST Framework
- Database: PostgreSQL

## Main Features

### 1. User Authentication
- Organizers can create an account and log in.
- Login is handled using JWT authentication.
- Protected pages are accessible only to authenticated organizers.
- Each organizer can manage only their own events.

### 2. Event Management
- Organizers can create, view, update, and manage events.
- Add event name, date, time, venue, description, banner, and logo.
- Support for online and offline events.
- Set maximum registration limits.

### 3. Landing Page Builder
- Organizers can customize their event landing pages.
- Add sections such as About, Schedule, and Speakers.
- Add images and edit section content.
- Publish or unpublish events.
- Each event gets a unique public URL.

### 4. Registration Form and Ticket Management
- Organizers can create custom registration forms.
- Add fields such as text, email, phone, dropdown, checkbox, and date.
- Mark fields as required.
- Create ticket categories and set ticket quantities.
- Manage registration availability.

### 5. Public Event Registration
- Participants can access published events without logging in.
- View event details and fill in the registration form.
- Select an available ticket category.
- Submit registration and receive a unique confirmation ID.

### 6. Participant Management
- Organizers can view registered participants.
- Search and filter participant details.
- View submitted registration information.
- Export participant records as CSV.

## How the Application Works

1. An organizer creates an account and logs in.
2. After login, the organizer enters the dashboard.
3. The organizer creates an event and adds its details.
4. The landing page builder is used to customize the public event page.
5. The organizer creates registration fields and ticket categories.
6. Once the event is published and registration is open, participants can access its public link.
7. Participants complete the form, select a ticket, and submit their registration.
8. The system validates the submitted information and checks ticket availability before saving the registration.
9. The registration is stored in the database with a unique confirmation ID.
10. The organizer can view, search, filter, and export participant details from the dashboard.

## Validation and Data Handling

- Required fields are checked before form submission.
- Email and other field inputs are validated.
- Backend validation is also performed to prevent invalid data from being saved.
- Registration is allowed only for published events with open registration.
- Ticket availability and maximum registration limits are checked before confirming registration.
- JWT authentication protects organizer operations.
- Events and participant records are associated with their respective events and organizers.

## How the Frontend and Backend Are Connected

- The React frontend provides the interface for organizers and participants.
- The Django REST Framework backend handles API requests and application logic.
- React communicates with Django through HTTP API requests.
- Django processes requests, performs validation, and interacts with the PostgreSQL database.
- The backend sends responses to React, which updates the displayed information.
- Public event pages and registration are available without organizer login, while organizer management features require authentication.

## Project Structure

The application has two main parts:

- **Frontend:** Handles the user interface, forms, dashboard, landing page builder, and public registration pages.
- **Backend:** Handles authentication, event creation, validation, ticket management, registrations, and participant records.

## GitHub Repository
