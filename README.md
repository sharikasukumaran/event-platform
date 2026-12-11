# Event Management and Registration Platform

A full-stack application for organizations to create events, publish event pages, collect participant registrations, and manage attendees. Organizers can customize the content on an event page, add their own registration questions, and create free ticket categories. Participants can visit a public event link and register without creating an organizer account.

There are two main user journeys:

Organizer: Sign up, log in, create an event, build the landing page, configure registration fields and free tickets, publish the event, and manage participants.
- **Participant:** Open the public event link, read the event details, complete the registration form, choose a ticket, and submit the registration.

This README describes the project structure and the code shared during development. Run the checks and manual tests in this document before presenting every feature as fully tested. The current registration serializer checks the main ticket and event rules, but it still needs server-side validation for every dynamic registration answer.

---

## Contents

1. [Features](#features)
2. [Technology stack](#technology-stack)
3. [How the application works](#how-the-application-works)
4. [Project structure](#project-structure)
5. [Database design](#database-design)
6. [Local setup](#local-setup)
7. [Running the application](#running-the-application)
8. [Main user workflows](#main-user-workflows)
9. [Backend apps, views, and serializers](#backend-apps-views-and-serializers)
10. [API reference](#api-reference)
11. [Validation](#validation)
12. [React frontend](#react-frontend)
13. [Security and data handling](#security-and-data-handling)
14. [Testing checklist](#testing-checklist)
15. [Git workflow](#git-workflow)
16. [Troubleshooting](#troubleshooting)
17. [Limitations and future improvements](#limitations-and-future-improvements)

---

## Features

### Organizer accounts

- Organizations can create an account and log in.
- The backend uses JSON Web Tokens (JWT) to protect organizer API requests.
- Organizer pages are protected so visitors cannot open the dashboard without signing in.
- A logout endpoint is available when the SimpleJWT token blacklist app is configured and migrated.

### Event management

- Create, view, update, and delete events.
- Save the event name, description, category, date, start and end times, venue or online status, contact email, banner, and logo.
- Generate a unique, readable slug for the public event URL.
- Set an optional maximum number of registrations for an event.
- Publish or unpublish an event.
- Open or close registrations without unpublishing the event.

### Landing page builder

- Add, edit, and delete landing-page sections.
- Update section titles and content.
- Add an optional image to a section.
- Change the display order and control whether a section is visible.
- Preview the event through its public event page.

The current `LandingSection` model stores the section title, content, image, position, and visibility. It does not have a separate `section_type` field.

### Registration form builder

Organizers can add custom participant questions using these field types:

- Short Text
- Long Text
- Email
- Phone
- Number
- Dropdown
- Radio
- Checkbox
- Date

Each field has a label, field type, required setting, optional choices, and display position. Dropdown, radio, and checkbox choices are entered one per line.

### Free ticket categories

- Create more than one ticket category for an event.
- Set a ticket name, description, and quantity.
- Optionally set the registration start and end date/time.
- Display ticket choices on the public event page.
- Support free tickets without a payment gateway.

A **registration field** and a **ticket category** have different jobs. A registration field asks the participant a question, such as “Which department are you from?” A ticket category is the pass the participant selects, such as “General Admission” or “VIP Pass.”

### Public registration and participant management

- Published events can be viewed without organizer login.
- Participants submit their name, email, phone number, selected ticket, and custom answers.
- The backend checks event publication status, registration status, event capacity, ticket ownership, ticket registration dates, ticket quantity, and duplicate email addresses.
- A successful registration returns a unique registration ID.
- The backend attempts to send a confirmation email. Actual delivery depends on the email settings.
- Organizer endpoints support participant lists, search, filters, and CSV export. Confirm that the corresponding participant screens are connected in the React application before treating the whole workflow as complete in the UI.

---

## Technology stack

| Part | Technology | What it does |
|---|---|---|
| Frontend | React, JavaScript, Vite | Displays pages, forms, navigation, and user interactions |
| Routing | React Router | Handles public and protected page routes |
| Backend | Python and Django | Runs the application and contains the business logic |
| API | Django REST Framework | Provides JSON endpoints, serializers, and permissions |
| Authentication | SimpleJWT | Issues access and refresh tokens |
| Database | PostgreSQL | Stores users, events, tickets, and registrations |
| Styling | CSS and component-level styles | Controls the layout and appearance |
| File storage | Django media files | Stores event banners, logos, and section images during local development |

React does not connect directly to PostgreSQL. It sends HTTP requests to the Django REST API. Django checks permissions and validates the request, uses the Django ORM to access the database, and sends a response back to React.

---

## How the application works
Organizer or participant browser
              |
              v
       React + Vite client
        localhost:5173
              |
              | HTTP requests (JSON or files)
              v
     Django REST Framework API
        localhost:8000
              |
              +--- Authentication and permissions
              +--- Serializers and validation
              +--- Views and viewsets
              |
              v
          Django ORM
              |
              v
          PostgreSQL
```

- React manages the screens, navigation, and form state.
- Serializers convert model data to JSON and validate incoming request data.
- Views and viewsets handle API requests and apply application rules.
- Django models define the database tables and relationships.
- PostgreSQL stores the application data.

---

## Project structure

The project is split into a `client` folder for React and a `server` folder for Django. The main files are organized as follows; your local repository may contain additional stylesheets, migrations, tests, and components.

```text
event-platform/
|
|-- README.md
|-- .gitignore
|
|-- client/
|   |-- package.json
|   |-- index.html
|   |-- .env                  # Local settings; do not commit
|   `-- src/
|       |-- main.jsx
|       |-- App.jsx
|       |-- api/
|       |   |-- http.js       # Shared API request helper
|       |   `-- auth.js       # Authentication helpers, if present
|       |-- components/
|       |   |-- LoginForm.jsx
|       |   |-- ProtectedRoute.jsx
|       |   |-- DashboardLayout.jsx
|       |   `-- EventList.jsx
|       `-- pages/
|           |-- Signup.jsx
|           |-- Dashboard.jsx
|           |-- CreateEvent.jsx
|           |-- LandingPageBuilder.jsx
|           |-- RegistrationFormBuilder.jsx
|           `-- PublicEvent.jsx
|
`-- server/
    |-- manage.py
    |-- requirements.txt      # If maintained in the repository
    |-- .env                  # Local settings; do not commit
    |-- config/
    |   |-- settings.py
    |   `-- urls.py
    |-- accounts/
    |   |-- models.py
    |   |-- serializers.py
    |   |-- views.py
    |   `-- urls.py
    |-- events/
    |   |-- models.py
    |   |-- serializers.py
    |   |-- views.py
    |   `-- urls.py
    `-- registrations/
        |-- models.py
        |-- serializers.py
        |-- views.py
        `-- urls.py
```

### Backend apps

- **`accounts`** handles the organization user model, signup, authentication, and account-related endpoints.
- **`events`** handles event details, landing-page sections, registration field definitions, and ticket categories.
- **`registrations`** handles participant records, public event and registration endpoints, participant lists, and CSV export.
- **`config`** contains the main Django settings and root URL configuration.

### Frontend areas

- **`api`** contains shared functions for calling the Django API.
- **`components`** contains reusable interface pieces, including route protection and dashboard layout.
- **`pages`** contains the main screens, including signup, dashboard, event creation, the builders, and the public event page.

---

## Database design

The database uses separate models for accounts, events, landing-page sections, registration questions, ticket categories, and participant registrations.

| Model | Purpose | Main fields and relationships |
|---|---|---|
| `Organization` | Organizer account | Django user fields, organization name, email, phone, and password hash |
| `Event` | Event information and settings | `organization`, `name`, `slug`, `description`, `date`, `start_time`, `end_time`, `venue`, `is_online`, `max_registrations`, `is_published`, `registrations_open` |
| `LandingSection` | Content shown on the landing page | `event`, `title`, `content`, `image`, `position`, `is_visible` |
| `RegistrationField` | A custom question for participants | `event`, `label`, `field_type`, `is_required`, `options`, `position` |
| `TicketCategory` | A free ticket type | `event`, `name`, `description`, `quantity`, `registration_start`, `registration_end` |
| `Registration` | One participant's registration | `event`, `ticket_category`, `registration_id`, `full_name`, `email`, `phone`, `answers`, `created_at` |

### Relationships


Organization
    |
    | one organization can create many events
    v
  Event
    |
    |-- many LandingSection records
    |-- many RegistrationField records
    |-- many TicketCategory records
    `-- many Registration records
                  |
                  `-- each registration selects one TicketCategory


### Design notes

- Each event belongs to one organization.
- Landing sections, registration fields, and ticket categories belong to an event.
- Each registration belongs to an event and selects one ticket category.
- Custom answers are stored in a JSON field because different events can ask different questions.
- Ticket names are unique within an event.
- Event slugs are unique and are used in public URLs such as `/event/technology-meetup`.
- Ticket quantities and the optional event-wide registration limit control capacity.
- The current implementation supports free tickets and does not include payment transactions.

---

## Local setup

### 1. Install the prerequisites

Install the following before running the project:

- Python compatible with the Django version used by the project.
- Node.js and npm.
- PostgreSQL.
- Git.

Check that they are available from PowerShell or Command Prompt:

```powershell
python --version
node --version
npm --version
git --version
```

### 2. Get the project

If the project is already on your computer, open a terminal in the project folder. Otherwise, clone your own repository and enter the folder:

```powershell
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd event-platform
```

Replace the placeholder with the repository URL shown by your Git hosting account.

### 3. Create the PostgreSQL database

Create a database using pgAdmin or `psql`. For example:

```sql
CREATE DATABASE event_platform;
```

Use the database name, username, password, host, and port that match your local PostgreSQL installation.

### 4. Configure the backend environment

Create a local file named `server/.env`. Do not commit this file or put real credentials in the README.

Example:

```env
SECRET_KEY=replace-with-a-long-random-secret
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DB_NAME=event_platform
DB_USER=postgres
DB_PASSWORD=replace-with-your-local-database-password
DB_HOST=127.0.0.1
DB_PORT=5432
```

These variable names must match the names read by `server/config/settings.py`. If your settings file uses different names, update the example to match it. Do not share your actual database password or Django secret key.

### 5. Set up the backend

Open a terminal in the `server` folder:

```powershell
cd server
```

Create a virtual environment if the project does not already have one:

```powershell
python -m venv venv
```

Activate it in PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Or activate it in Command Prompt:

```cmd
venv\Scripts\activate
```

Install the packages from `requirements.txt`, if the file is present:

```powershell
python -m pip install -r requirements.txt
```

If the project does not yet have a requirements file, install the packages used by the project and save the installed versions:

```powershell
python -m pip install Django djangorestframework djangorestframework-simplejwt django-cors-headers "psycopg[binary]" Pillow python-dotenv
python -m pip freeze > requirements.txt
```

Keep the virtual environment inside `server/venv/`. Do not create another virtual environment inside one of the Django apps.

### 6. Apply database migrations

Run these commands from `server/` with the virtual environment activated:

```powershell
python manage.py check
python manage.py showmigrations
python manage.py migrate
```

`migrate` applies the existing migration files to the database. When you change Django models, generate and apply new migrations:

```powershell
python manage.py makemigrations
python manage.py migrate
```

Do not delete migration folders or the database to fix an ordinary application error. Check the error and correct the underlying problem instead.

You can optionally create a Django admin user:

```powershell
python manage.py createsuperuser
```

This account is used for Django admin access. It is separate from the normal organization signup flow.

### 7. Set up the frontend

Open a second terminal, go to the `client` folder, and install the packages:

```powershell
cd client
npm install
```

If `client/src/api/http.js` reads the `VITE_API_URL` environment variable, create `client/.env` with:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

The URL must match the API base URL used by the shared request helper. Restart Vite after changing a Vite environment variable.

---

## Running the application

Run Django and React in two separate terminals. Keep both terminals open while using the application.

### Terminal 1: Django backend

From the project folder, run:

```powershell
cd "C:\path\to\event-platform\server"
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

Django should display a message showing that the development server is running, usually at:

```text
http://127.0.0.1:8000/
```

### Terminal 2: React frontend

From the project folder, run:

```powershell
cd "C:\path\to\event-platform\client"
npm run dev
```

Vite should display the frontend URL, usually:

```text
http://localhost:5173/
```

Open the exact URL displayed by Vite. Opening `localhost` without a port does not open the React development server.

### Local development URLs

| Application | URL |
|---|---|
| React frontend | `http://localhost:5173/` |
| Django backend | `http://127.0.0.1:8000/` |
| Django admin | `http://127.0.0.1:8000/admin/` |

These addresses are for local development. They are not public deployment links.

---

## Main user workflows

### Organizer workflow

1. Open the React application and register an organization.
2. Log in using the configured credentials.
3. Open the dashboard and go to the events list.
4. Create an event and enter its details.
5. Open the landing-page builder and add or edit sections.
6. Open the registration form builder and add participant questions.
7. Add free ticket categories and set their quantities and optional registration dates.
8. Publish the event.
9. Copy the public event URL and open it in a private browser window to test the participant experience.
10. Open the participant list and test search, filters, and CSV export if those screens are connected in the frontend.

### Participant workflow

1. Open the public URL, for example `/event/<event-slug>`, without signing in.
2. Read the event details and visible landing-page sections.
3. Enter a name, email address, and phone number.
4. Select a ticket category.
5. Answer the custom registration questions.
6. Submit the form and note the registration ID returned by the API.

A participant should not be able to register for an unpublished event, a closed event, an event at capacity, a sold-out ticket, or a ticket outside its registration window.

---

## Backend apps, views, and serializers

A **model** defines the data stored in the database. A **serializer** converts model data to and from JSON and validates incoming values. A **view** or **viewset** receives the request, checks permissions, applies business rules, and returns the response.

### 1. Accounts app

**Purpose:** organization accounts and authentication.

Main files:

- `accounts/models.py` defines the custom `Organization` user model.
- `accounts/serializers.py` handles signup and, if configured, profile data.
- `accounts/views.py` contains signup, token/logout, and profile views where enabled.
- `accounts/urls.py` maps account API paths to those views.

The signup serializer should:

- Accept only the account fields required by the application.
- Validate required values and formats.
- Apply password-strength checks if Django's password validators are configured.
- Create the account with Django's `create_user()` method so the password is hashed.
- Mark the password as write-only so it is not included in API responses.

The JWT token endpoint returns an access token and a refresh token. React sends the access token in the `Authorization: Bearer <token>` header for protected API calls. A refresh endpoint can issue a new access token. The logout endpoint can blacklist the refresh token when the SimpleJWT blacklist app is installed and its migrations have been applied.

Check the current account serializers and URL file before relying on optional profile or logout routes. The default SimpleJWT token view normally authenticates using the configured username field; do not assume email login unless it has been implemented explicitly.

### 2. Events app

**Purpose:** event details, landing-page sections, custom registration fields, and ticket categories.

#### `EventSerializer`

The event serializer handles the fields used to create and update an event. The event owner should be assigned by the backend from `request.user`, not accepted as a trusted value from the browser.

The current `Event` model includes rules for:

- Generating a unique slug when one is not supplied.
- Rejecting a past event date during initial creation.
- Requiring the end time to be later than the start time.
- Requiring a venue for an offline event.
- Preventing the event-wide registration maximum from being reduced below existing registrations.

**Important:** Django does not automatically call a model's `clean()` method every time `save()` is called. Make sure the serializer runs model validation or implements the same checks itself if these rules must apply to API requests.

#### `SectionSerializer`

The section serializer handles landing-page content. The current model stores:

- `event`: the parent event, assigned by the nested backend viewset.
- `title`: the section heading.
- `content`: the section text.
- `image`: an optional uploaded image.
- `position`: the section's display order.
- `is_visible`: whether the section appears on the public page.

The current model does not store a `section_type` value.

#### `RegistrationFieldSerializer`

The registration field serializer handles each custom participant question. The model stores:

- `label`: the question shown to the participant.
- `field_type`: `short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, or `date`.
- `is_required`: whether an answer is mandatory.
- `options`: the available choices for dropdown, radio, and checkbox fields.
- `position`: the question's display order.
- `event`: the parent event, assigned by the backend.

The serializer should reject blank labels, unsupported field types, and invalid option structures. For choice fields, it should also check that a participant's answer is one of the configured choices. Confirm the exact checks in the current serializer.

#### `TicketCategorySerializer`

The ticket serializer handles free ticket categories. The model stores the ticket name, description, quantity, registration start and end times, and parent event.

The model includes a minimum quantity validator, a unique ticket name per event, and model-level checks for valid registration dates and reducing quantity below the number of registrations already made. As with event validation, ensure that model `clean()` rules are actually called by the API serializer or equivalent serializer validation.

### 3. Registrations app

**Purpose:** public registration, participant records, organizer participant lists, and CSV export.

#### `RegistrationSerializer`

The public registration serializer accepts:

- `full_name`
- `email`
- `phone`
- `ticket_category`
- `answers`

The database ID and generated registration ID are read-only fields.

The shared serializer code checks that:

1. An event is supplied in serializer context.
2. The event is published.
3. Registrations are open.
4. The email is trimmed and converted to lowercase.
5. The same email has not already registered for the event.
6. A ticket category has been selected.
7. The selected ticket belongs to the event.
8. The ticket registration start time has passed, if one is set.
9. The ticket registration end time has not passed, if one is set.
10. The ticket has not reached its quantity limit.

The serializer creates the registration using the event stored in its context. The public request should not be allowed to choose a different event by submitting an event ID.

**Integration fix to make:** the shared `RegistrationSerializer.create()` method already passes `event=self.context["event"]` to the model. The shared `PublicRegistrationView` also calls `serializer.save(event=event)`. This can pass the `event` keyword twice and cause a `TypeError`. With the current custom `create()` method, change the view to call `serializer.save()` after validation. Then test a real public registration.

#### `OrganizerRegistrationSerializer`

This serializer returns participant information to organizer views. It includes the registration ID, event ID and name, participant details, custom answers, ticket category and ticket name, and registration time.

#### Registration views

- **`PublicEventView`** returns a published event, its visible landing-page sections, registration fields, ticket categories, and a registration availability flag.
- **`PublicRegistrationView`** accepts public registration requests. It locks the event row inside a database transaction, checks event-wide capacity, validates the registration, saves it, and returns a confirmation response containing the registration ID.
- **`OrganizerParticipantsView`** requires login and checks that the event belongs to the current organization. It supports search by participant name, email, or phone, and filters by ticket or registration date.
- **`ExportParticipantsView`** checks event ownership and returns participant records as a CSV file.
- **`AllOrganizerRegistrationsView`** returns registrations belonging to events owned by the current organization.

The public registration view attempts to send a confirmation email after saving the registration. The shared code uses `fail_silently=True`, so the registration can succeed even if the email does not arrive. Email delivery should be configured and tested separately.

---

## API reference

The root Django URL configuration mounts the three apps under `/api/accounts/`, `/api/events/`, and `/api/registrations/`. Check the local `urls.py` files if an endpoint returns a 404; those files define the final URL patterns.

### Accounts

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `POST` | `/api/accounts/register/` | Register an organization | Public |
| `POST` | `/api/accounts/token/` | Obtain JWT tokens | Public |
| `POST` | `/api/accounts/token/refresh/` | Refresh an access token | Public with a valid refresh token |
| `POST` | `/api/accounts/logout/` | Blacklist a refresh token, if configured | Authenticated |
| `GET` / `PATCH` | `/api/accounts/profile/` | View or update the current organization profile, if configured | Authenticated |

### Events

The event router is mounted under `/api/events/`, and the event resource is named `events`.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `GET` | `/api/events/events/` | List the current organizer's events | Authenticated |
| `POST` | `/api/events/events/` | Create an event | Authenticated |
| `GET` | `/api/events/events/<event_id>/` | Retrieve an owned event | Authenticated |
| `PUT` / `PATCH` | `/api/events/events/<event_id>/` | Update an owned event | Authenticated |
| `DELETE` | `/api/events/events/<event_id>/` | Delete an owned event | Authenticated |
| `GET` / `POST` | `/api/events/events/<event_id>/sections/` | List or create landing sections | Authenticated, event owner only |
| `GET` / `POST` | `/api/events/events/<event_id>/fields/` | List or create registration fields | Authenticated, event owner only |
| `GET` / `POST` | `/api/events/events/<event_id>/tickets/` | List or create ticket categories | Authenticated, event owner only |
| `POST` | `/api/events/events/<event_id>/publish/` | Publish an event | Authenticated, event owner only |
| `POST` | `/api/events/events/<event_id>/unpublish/` | Unpublish an event | Authenticated, event owner only |
| `POST` | `/api/events/events/<event_id>/close_registrations/` | Close registrations | Authenticated, event owner only |
| `POST` | `/api/events/events/<event_id>/open_registrations/` | Reopen registrations | Authenticated, event owner only |

The nested section, field, and ticket endpoints also support detail, update, and delete operations through the nested router. Confirm the exact methods in `server/events/urls.py`.

### Public event and registration

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `GET` | `/api/registrations/public/events/<slug>/` | Get a published event, its sections, fields, and tickets | Public |
| `POST` | `/api/registrations/public/events/<slug>/register/` | Submit a participant registration | Public |

Example registration request:

```json
{
  "full_name": "Ananya Nair",
  "email": "ananya@example.com",
  "phone": "9876543210",
  "ticket_category": 1,
  "answers": {
    "College Name": "Example College",
    "Department": "Statistics"
  }
}
```

The ticket ID must belong to the event in the public URL. The current React public page uses field labels as keys in the `answers` object. Using stable registration-field IDs instead would be safer if labels are edited later.

### Organizer participant endpoints

The registration app includes organizer participant-list, CSV-export, and all-organizer-registration views. The exact URL patterns for these views are defined in `server/registrations/urls.py`. Check that file before using or documenting a specific participant endpoint path.

---

## Validation

Validation should happen in both the frontend and the backend.

- **Frontend validation** helps participants and organizers correct simple mistakes before submitting a form.
- **Backend validation** is essential because requests can be sent without using the React interface. Django must independently reject invalid or unauthorized data.

| Area | Validation to check | Current implementation notes |
|---|---|---|
| Organization signup | Required fields, valid email, password strength, unique account values | Confirm the signup serializer uses `create_user()` and write-only password handling. |
| Login | Incorrect credentials and invalid or expired tokens are rejected | SimpleJWT is used for token authentication. |
| Event details | Required name/date/time, end time after start time, venue for offline events, valid capacity | Several rules are in `Event.clean()`. Ensure the API serializer calls model validation or repeats the rules. |
| Event slug | Slug must be unique | The `Event.save()` method generates a unique slug when one is not supplied. |
| Landing sections | Valid parent event, valid content, image type/size, position and visibility | Nested views check event ownership. Add explicit server-side file validation if required. |
| Registration fields | Supported field type, non-empty label, valid options | The model defines supported field types. Confirm serializer checks for labels and options. |
| Required custom answers | Required questions must have answers | The React page checks required fields, but the shared backend registration serializer does not yet validate every dynamic answer. |
| Choice answers | Dropdown/radio answers must match one option; checkbox answers must contain only allowed options | Add and test this on the backend. |
| Ticket category | Valid name, quantity of at least one, unique name per event, valid registration window | Model validators and `clean()` rules exist. Ensure they run during API writes. |
| Ticket ownership | Selected ticket must belong to the event | Checked by the shared `RegistrationSerializer`. |
| Ticket registration dates | Registration must be within the ticket's configured window | Checked by the shared `RegistrationSerializer`. |
| Ticket quantity | Ticket must not be sold out | Checked by counting registrations for the ticket. |
| Duplicate participant | Same email cannot register twice for the same event | Checked after the email is normalized. |
| Event status | Event must be published and registrations must be open | Checked by the public registration view and serializer. |
| Event capacity | Event-wide maximum must not be exceeded | Checked in the public registration view inside a database transaction. |
| Organizer access | An organizer can only access their own events and registrations | Event and nested viewsets scope records to the authenticated user; participant and export views check ownership. |
| CSV export | Export includes only the organizer's participants for the selected event | The export view checks event ownership before generating the file. |

### Dynamic registration answers still need server-side validation

The public React page displays fields returned by the public event endpoint and checks required fields in the browser. The shared backend `RegistrationSerializer.validate()` does not yet check every answer against the event's configured registration fields.

For complete validation, the backend should:

1. Load the registration fields configured for the event.
2. Check that every required field has a non-empty answer.
3. Reject answer keys that do not belong to the event's configured fields.
4. Validate values according to their field type, such as number, date, email, or text.
5. For dropdown and radio fields, allow only one of the configured options.
6. For checkbox fields, accept a list containing only configured options.
7. Return clear field-specific validation errors when an answer is missing or invalid.

Do not rely only on React validation for registration correctness.

---

## React frontend

### Main application routes

The `App.jsx` route structure shared during development contains these pages:

| Route | Page | Purpose |
|---|---|---|
| `/login` | `LoginForm` | Organizer login |
| `/signup` | `Signup` | Organization signup |
| `/event/:slug` | `PublicEvent` | Public event page and participant registration |
| `/dashboard` | `DashboardLayout` with `Dashboard` | Protected organizer dashboard |
| `/dashboard/events` | `EventList` | List the organizer's events |
| `/dashboard/events/new` | `CreateEvent` | Create an event |
| `/dashboard/events/:eventId/builder` | `LandingPageBuilder` | Edit landing-page sections and publish controls |
| `/dashboard/events/:eventId/registration-builder` | `RegistrationFormBuilder` | Configure custom questions and free ticket categories |

The public event route is outside the protected dashboard route so visitors can read and register for an event without logging in. The dashboard route is wrapped in `ProtectedRoute`.

### React concepts used in the project

- **Components** are reusable parts of the interface, such as a login form or event list.
- **JSX** describes what React should display.
- **Props** pass data from a parent component to a child component.
- **State (`useState`)** stores changing values such as form inputs, event data, loading flags, and error messages.
- **Effects (`useEffect`)** load data when a page opens or a route parameter changes.
- **Event handlers** respond to actions such as clicking a button or submitting a form.
- **React Router** changes pages without a full browser reload.

### API request flow

1. A React page calls the shared request helper in `src/api/http.js`.
2. The helper sends a request to the Django API base URL.
3. For protected requests, it includes the access token in the Authorization header.
4. Django checks the token and the endpoint permissions.
5. The serializer validates the input and converts model data.
6. The view or viewset performs the requested operation and returns a response.
7. React updates its state and displays the result.

### Builder behaviour

**Landing page builder:** loads the event and its sections, then allows the organizer to add, edit, delete, reorder, and show or hide sections. The current model stores title, content, image, position, and visibility. It does not store a separate section type.

**Registration form builder:** loads the event's custom fields and ticket categories. It allows the organizer to create, edit, and delete registration fields and free ticket categories. Registration field data should use the backend property name `is_required`. Ticket data uses `name`, `description`, `quantity`, `registration_start`, and `registration_end`.

**Public event page:** loads the published event, visible sections, custom fields, and ticket categories. It submits participant details, the selected ticket ID, and the custom answers to the public registration endpoint.

Example payload:

```json
{
  "full_name": "Participant Name",
  "email": "participant@example.com",
  "phone": "9876543210",
  "ticket_category": 1,
  "answers": {}
}
```

The public page should show loading, error, success, and registration-unavailable states. The backend decides whether a registration is accepted.

---

## Security and data handling

### Passwords and authentication

- Use Django's password hashing. Account creation should use `create_user()` or `set_password()`; never save a raw password directly.
- Passwords must not be returned in API responses. Signup serializers should mark them as write-only.
- Protected organizer APIs should require JWT authentication and `IsAuthenticated` permissions.
- Public event and registration endpoints use `AllowAny` because participants do not need organizer accounts.

### Organization-level access control

Each organization should only be able to access its own events and related records.

- `EventViewSet.get_queryset()` filters events by `organization=request.user`.
- `perform_create()` assigns the current user as the event owner on the server.
- Nested section, field, and ticket viewsets first check that the parent event belongs to the current organization.
- Participant-list and CSV-export views check event ownership before returning data.
- Do not trust an organization ID sent by the browser to determine ownership.

### Environment files and secrets

Do not commit any of the following:

- `server/.env`
- `client/.env`
- Database passwords
- Django `SECRET_KEY`
- SMTP passwords or API keys
- Virtual environment folders or `node_modules`

An `.env.example` file can contain placeholder values, but it must not contain real credentials. If a real secret has been pushed to a public repository, rotate it. Removing the file in a later commit does not make an exposed secret safe again.

### Token storage

If the current React authentication helper stores JWTs in `localStorage`, that is a simple implementation for a development project, but it can expose tokens if the site has a cross-site scripting (XSS) vulnerability. A production system should consider secure, HttpOnly cookies with an appropriate CSRF strategy and HTTPS.

### File uploads

Event banners, logos, and section images are stored through Django media fields. Before production, validate file types and sizes on the server, restrict accepted formats, and use suitable media storage. Browser-side file checks alone are not sufficient.

---

## Testing checklist

Run the automated checks first, then test the application manually from signup through participant registration.

### Backend checks

From `server/`, with the virtual environment activated:

```powershell
python manage.py check
python manage.py showmigrations
python manage.py makemigrations --check --dry-run
python manage.py test
```

These commands check the Django configuration, show migration status, detect model changes without creating migration files, and run the tests that exist in the project.

Apply migrations when needed:

```powershell
python manage.py migrate
```

A test command that runs zero meaningful tests does not prove that the application works. Add tests for the important business rules.

### Frontend checks

From `client/`:

```powershell
npm install
npm run build
```

Run lint or test commands only if they are defined in `client/package.json`.

### Manual end-to-end checks

#### Accounts and access

- [ ] Register a new organization.
- [ ] Confirm the password is not returned in the signup response.
- [ ] Log in and confirm that tokens are returned.
- [ ] Open the dashboard without a token and confirm that the user is redirected to login.
- [ ] Log out and confirm that the frontend clears the authentication state.
- [ ] Create two organizations and verify that one cannot view, update, or delete the other's event by changing the event ID in the URL.

#### Event management

- [ ] Create an event with valid details.
- [ ] Edit the event and save the changes.
- [ ] Confirm the event receives a unique slug.
- [ ] Try invalid date, time, venue, and capacity values.
- [ ] Confirm that one organization cannot access another organization's event.

#### Landing page builder

- [ ] Add more than one section.
- [ ] Edit section titles and content.
- [ ] Upload an image if image upload is enabled in the interface.
- [ ] Change section order and visibility.
- [ ] Open the public event page and confirm that only visible sections appear in the saved order.

#### Registration form builder

- [ ] Add each supported field type.
- [ ] Add dropdown, radio, and checkbox choices one per line.
- [ ] Mark a field as mandatory and save it.
- [ ] Edit and delete a field.
- [ ] Open the public event page and confirm the fields appear.
- [ ] Submit missing or invalid answers and confirm that the backend rejects them after dynamic server-side validation is added.

#### Tickets and publishing

- [ ] Add ticket categories such as General Admission and VIP Pass.
- [ ] Set ticket quantities and registration dates.
- [ ] Confirm that ticket choices appear on the public page.
- [ ] Publish the event and open its public URL in a logged-out browser.
- [ ] Unpublish the event and confirm that it is no longer available through the public endpoint.
- [ ] Close registrations and confirm that new submissions are rejected.
- [ ] Try to register for a sold-out ticket and confirm that the request is rejected.
- [ ] Try to exceed the event-wide registration limit and confirm that the request is rejected.

#### Public registration and participant management

- [ ] Submit a valid registration.
- [ ] Confirm that the response includes a registration ID.
- [ ] Try registering again with the same email for the same event and confirm that the duplicate is rejected.
- [ ] Confirm that a ticket from another event cannot be selected.
- [ ] Confirm that registration outside the ticket registration window is rejected.
- [ ] Confirm that the organizer can see the participant record.
- [ ] Search by participant name, email, and phone.
- [ ] Filter by ticket category and registration date.
- [ ] Download the CSV and confirm that it contains only participants for the organizer's event.

---

## Git workflow

A useful Git history shows real development milestones. Do not create fake commits or rewrite history to make the project appear to have been developed differently.

### Check the current repository

Run these commands from the project root:

```powershell
git status
git branch --show-current
git log --oneline --decorate -10
```

### Recommended `.gitignore` entries

Make sure the root `.gitignore` excludes secrets, virtual environments, dependency folders, and generated build files:

```gitignore
# Environment files and secrets
.env
.env.*
!.env.example
server/.env
client/.env

# Python
server/venv/
venv/
__pycache__/
*.py[cod]

# Local databases
*.sqlite3

# Node
node_modules/
client/node_modules/
client/dist/

# Build and test output
build/
dist/
.coverage
.pytest_cache/
```

Do not ignore Django migration files. They are part of the project and should normally be committed.

### Examples of meaningful commit messages

Use commit messages like these when the corresponding work has actually been completed:

```text
feat(accounts): add organization signup and JWT authentication
feat(events): add event CRUD and organization ownership checks
feat(events): add landing page section management
feat(registrations): add custom registration field builder
feat(events): add free ticket category management
feat(registrations): add public event and registration flow
feat(registrations): add participant search and CSV export
fix(validation): enforce ticket and event capacity rules
ui: improve builder loading and error states
test: add registration and permission tests
docs: add project setup and technical documentation
```

These are examples, not a record of commits that have already been made.

### Commit the README

After saving this file as `README.md` in the main `event-platform` folder:

```powershell
git status
git add README.md
git commit -m "docs: add project setup and technical documentation"
git push
```

If Git reports that there is nothing to commit, check that the README is saved in the project root. If pushing fails because the branch name is different, check the current branch using `git branch --show-current` and push that branch.

---

## Troubleshooting

### `localhost` refused to connect (`ERR_CONNECTION_REFUSED`)

- Check that the Django terminal is still running and has not stopped with a traceback.
- Check that the Vite terminal is still running.
- Open `http://localhost:5173/` for the React application.
- Open `http://127.0.0.1:8000/` to check the Django server.
- If either terminal shows an error, fix that error before trying the browser again.

### Django cannot connect to PostgreSQL

- Confirm that the PostgreSQL service is running.
- Confirm that the database exists.
- Check `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` in the local environment file.
- Confirm that `settings.py` loads the same variable names.
- Do not delete migrations or the database as the first troubleshooting step.

### Python reports `No module named ...`

Activate the backend virtual environment and install the dependencies:

```powershell
venv\Scripts\activate
python -m pip install -r requirements.txt
```

### An API request returns 404

- Check the API base URL in `client/src/api/http.js` or `client/.env`.
- Compare the request path with `server/config/urls.py` and the app's `urls.py`.
- Remember that the events router is mounted under `/api/events/` and the event resource is named `events`, producing paths such as `/api/events/events/`.

### An API request returns 401 or 403

- Confirm that login succeeded and the access token has not expired.
- Confirm that the API helper sends the token as a Bearer token.
- Confirm that the logged-in organization owns the requested event.
- Public event and registration endpoints should allow unauthenticated access. Organizer management endpoints should require authentication.

### Uploaded images do not appear

- Check `MEDIA_URL` and `MEDIA_ROOT` in Django settings.
- In development, confirm that media URLs are served when `DEBUG=True`.
- Confirm that the file was saved and that the API returns the expected media URL.

---

## Limitations and future improvements

The following items should be checked or completed before describing the application as production-ready:

1. **Registration save call:** Correct the duplicate `event` argument described in the registration serializer section, then test a real registration from the public page.
2. **Dynamic answer validation:** Add backend validation for required fields, field types, and dropdown/radio/checkbox options. Browser validation alone is not enough.
3. **Model validation:** Make sure the API serializers run the `Event` and `TicketCategory` model validation rules. Defining `clean()` on a model does not automatically run it on every save.
4. **Answer keys:** The current public page uses field labels as keys in the `answers` JSON object. Field IDs would be more reliable if labels are later changed.
5. **Automated tests:** Add tests for signup, password hashing, organization access isolation, event publishing, ticket limits, dynamic answers, duplicate registrations, public registration, and CSV export.
6. **File validation:** Add server-side checks for image formats and upload sizes.
7. **Email delivery:** Configure and test an SMTP or transactional email service. The current view fails silently if the confirmation email cannot be sent.
8. **Production security:** Turn off debug mode, use a strong secret key, configure allowed hosts and HTTPS, restrict CORS, and use suitable production file storage.
9. **Participant interface:** The backend participant-list and CSV-export views are present in the shared code. Confirm that the corresponding organizer pages and routes are connected in React if the assignment expects these actions through the UI.
10. **Deployment:** A production deployment needs configured frontend and backend hosting, environment variables, a database, CORS settings, media storage, and applied migrations. The local URLs in this README are for development only.

Possible bonus features include QR-code tickets, drag-and-drop page editing, additional landing-page templates, dashboard charts, extra field types, and broader automated test coverage.

---

## Final submission checklist

- [ ] `README.md` is saved in the project root beside `client/` and `server/`.
- [ ] No `.env` file, password, secret key, virtual environment, or `node_modules` folder is committed.
- [ ] Backend checks pass and required migrations have been applied.
- [ ] The frontend production build succeeds.
- [ ] Django and Vite both start in separate terminals.
- [ ] Organization signup and login work.
- [ ] One organization cannot access another organization's events or participant records.
- [ ] Event creation and editing work.
- [ ] Landing-page sections save and appear on the public page.
- [ ] Custom registration fields and ticket categories save and appear on the public page.
- [ ] Public registration returns a registration ID.
- [ ] The backend validates dynamic answers and allowed choices.
- [ ] Participant list, search, filters, and CSV export work.
- [ ] The setup instructions have been checked on a clean environment or another machine.
- [ ] Git commits reflect the actual work completed.

---

**Development note:** This README describes a local development and assignment project. Do not describe it as production-ready or claim that an item is fully tested until you have verified it in the running application.


