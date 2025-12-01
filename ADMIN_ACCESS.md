# Admin Access - HealthSensePlus

## Default Admin Credentials

The system comes with a pre-configured admin account for system administration.

### Login Details

- **Email:** `admin@gmail.com`
- **Password:** `admin123`

### How to Access Admin Panel

1. Go to the **Login** page (not signup)
2. Enter the admin credentials above
3. You will be automatically redirected to the Admin Dashboard

### Admin Capabilities

- **User Management**: View and manage all users (patients and doctors)
- **Doctor Approval**: Approve or reject doctor registration requests
- **System Analytics**: View platform-wide statistics and reports
- **Appointment Oversight**: Monitor all appointments across the platform

### Security Notes

- Admin role is **not available** during public registration
- Only the pre-configured admin account can access admin features
- Admin credentials should be changed in production environments
- For development/testing purposes, use the credentials above

### Setting Up Admin (Development)

If you need to recreate or update the admin account, run:

```bash
npm run setup:admin
```

This will create/update the admin user with the default credentials.

---

**Note**: In a production environment, these default credentials should be changed immediately for security purposes.
