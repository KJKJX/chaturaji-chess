# Chaturaji Chess Website

This is a simple React Vite + Tailwind CSS repository. Feel free to make any pull request.

### Note: Other contributor was still me in my acquaintance's account.

# Startup

Clone the repo and run "npm i", which will install all necessary dependencies.

## Firebase setup

The account page uses Firebase Authentication (email/password) and Cloud
Firestore. To enable it locally:

1. Create a Firebase project and register a web app.
2. In Firebase Authentication, enable the **Email/Password** sign-in provider.
3. Create a Cloud Firestore database.
4. Copy `.env.example` to `.env.local` and fill in the web app values from
   Firebase project settings. Restart the Vite dev server after changing env
   values.
5. In **Firestore Database → Rules**, publish the contents of
   `firestore.rules`.

The Firebase web configuration is supplied through Vite environment variables;
do not commit `.env.local`. Firebase web API keys identify the app, while
Firestore security rules enforce database access.

New accounts save a username profile and reserve the username
case-insensitively. Quote and outstanding-game submissions are written to the
`content` collection with `status: "pending"`. They are not publicly displayed
until an administrator approves them in the **Review Submissions** tab. The
Learn/Chaturaji Content view listens for published quote/game documents and
continues to show its local sample content as a fallback. The site displays at
most two quotes and two outstanding games total, including the sample content.
It also accepts at most two active quote submissions and two active game
submissions across all accounts; pending and published entries use global
Firestore slots. Rejecting a pending submission frees its slot; published
submissions keep their slots. Only admins can change slot state through the
rules-protected moderation flow.

### Admin review and account roles

Admin roles are stored on each account's Firestore profile in the boolean
`isAdmin` field. Publish `firestore.rules` before using admin features.

To bootstrap the first admin, create an account normally, then in Firebase
Console open **Firestore Database → Data → users → `<your-auth-uid>`** and add
the field `isAdmin` with type **boolean** and value `true`. Find the UID in
**Authentication → Users**. The Console operation is privileged and does not
require `gcloud` or local service-account credentials. Refresh the account page
after the role is set.

After the first admin is set up, admins can use the **Manage Admins** tab to
grant or remove admin access by username or Firebase UID. Firestore rules allow
only existing admins to change this role; new accounts are always created with
`isAdmin: false`. Admins also see a **Review Submissions** tab with pending
quotes and outstanding games. They can collapse entries, edit a pending item
and save it for later, approve and publish it, or reject it. Regular users
cannot read the full pending queue, change account roles, or publish their own
entries.

I will test and accept pull request in due time from the submission, and you will receive a spot on Player Profiles as a contributor.

### The link: https://chaturaji-profile.netlify.app

## That's all. Thanks!
