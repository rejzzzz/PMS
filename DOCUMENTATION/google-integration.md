# Google Integration

Setup Google Sheets sync and OAuth authentication.

## Google Sheets Integration

Sync student and company data from Google Sheets.

### 1. Create Google Cloud Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create new project or select existing
3. Enable APIs:
    - Google Sheets API
    - Google Drive API (optional)

### 2. Create Service Account

1. Navigate to "IAM & Admin" → "Service Accounts"
2. Click "Create Service Account"
3. Name it (e.g., "placement-cell-sync")
4. Grant "Editor" role
5. Click "Done"

### 3. Generate Key

1. Click on service account
2. Go to "Keys" tab
3. "Add Key" → "Create new key" → JSON
4. Download the JSON file

### 4. Configure Environment

From the downloaded JSON, extract:

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Key_Here\n-----END PRIVATE KEY-----\n"
```

**Important:** Keep the `\n` characters in the private key.

### 5. Share Your Sheet

1. Open your Google Sheet
2. Click "Share"
3. Add service account email with "Editor" access
4. Copy Sheet ID from URL:

    ```
    https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
    ```

5. Add to `.env.local`:
    ```env
    GOOGLE_SHEET_ID=your_sheet_id
    ```

### 6. Sheet Format

**Students Sheet (Tab: "Students"):**

```
Roll Number | Name | Email | Mobile | Branch | CGPA | Backlogs | Passing Year
S20210001   | John | s...  | 98...  | CSE    | 8.5  | 0        | 2025
```

**Companies Sheet (Tab: "Companies"):**

```
Name      | Website           | Industry  | Description
Google    | google.com        | Tech      | Search engine...
Microsoft | microsoft.com     | Tech      | Software company...
```

### 7. Sync Data

Use the sync API endpoint:

```bash
# Sync students
curl -X POST http://localhost:3000/api/students/sync

# Sync companies
curl -X POST http://localhost:3000/api/companies/sync
```

Or trigger from admin dashboard.

## Google OAuth (Optional)

Allow users to sign in with Google.

### 1. Configure OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Choose "Internal" (for organization) or "External"
3. Fill in app information:
    - App name: "Placement Cell"
    - User support email
    - Developer contact
4. Add scopes:
    - `userinfo.email`
    - `userinfo.profile`
5. Save

### 2. Create OAuth Client

1. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
2. Application type: "Web application"
3. Name: "Placement Cell Web"
4. Authorized redirect URIs:
    - `http://localhost:3000/api/auth/callback/google` (dev)
    - `https://yourdomain.com/api/auth/callback/google` (prod)
5. Create

### 3. Configure Environment

```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
```

### 4. Test OAuth

1. Restart your app
2. Go to login page
3. Click "Sign in with Google"
4. Authorize the app

## Troubleshooting

**"No key or keyFile set" error:**

- Verify `GOOGLE_PRIVATE_KEY` includes `\n` characters
- Check the key is wrapped in quotes in `.env.local`

**"Insufficient permissions" error:**

- Ensure service account has Editor access to the sheet
- Check Sheets API is enabled

**OAuth redirect error:**

- Verify redirect URI matches exactly (including http/https)
- Check `NEXTAUTH_URL` is set correctly

**Sheet not found:**

- Verify `GOOGLE_SHEET_ID` is correct
- Ensure sheet is shared with service account
- Check sheet tabs are named correctly

## Security Notes

- Keep service account key secure (never commit)
- Use Internal OAuth for organization-only access
- Restrict OAuth scopes to minimum required
- Regularly rotate service account keys
