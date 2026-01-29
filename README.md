# 🛡️ IGRES Authentication System
> **Identity Guard via Rhythm & Electronic Signatures**

IGRES is an advanced **Behavioral Biometric Authentication System** that verifies users not just by *what* they know (password), but by *how* they behave. It analyzes unique keystroke dynamics and mouse movement patterns to create a digital fingerprint that is nearly impossible to forge.

## 🚀 Features

* **Keystroke Dynamics:** Measures "Dwell Time" (key hold duration) and "Flight Time" (speed between keys).
* **Mouse Pattern Analysis:** Tracks velocity, acceleration, and "human jitter" to distinguish genuine users from impostors.
* **🤖 Bot Detection:** Automatically blocks authentication attempts that exhibit robotic, non-human movement variances.
* **Live Security Meter:** Real-time feedback showing identity confidence as the user types.
* **Heatmap Visualization:** Visualizes the user's mouse path during login attempts.
* **Persistent Database:** Uses a local JSON-based storage system to save user profiles securely.
* **Admin Panel:** a secured dashboard to view registered users, analyze their biometric scores, and manage the database.

## 🛠️ Tech Stack

* **Backend:** Node.js & Express
* **Frontend:** Vanilla JavaScript, HTML5, CSS3 (SOC-style Dark Mode)
* **Database:** JSON File System (Persistent Local Storage)

## 📦 Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/ajumondes/User-authentication-via-Keyboard-typing-and-Mouse-movement-patterns.git](https://github.com/ajumondes/User-authentication-via-Keyboard-typing-and-Mouse-movement-patterns.git)
    cd User-authentication-via-Keyboard-typing-and-Mouse-movement-patterns
    ```

2.  **Install Dependencies**
    You only need Express for the server.
    ```bash
    npm install express
    ```

3.  **Run the Server**
    ```bash
    node app.js
    ```

4.  **Access the Application**
    Open your browser and navigate to:
    `http://localhost:3000`

## 📖 How It Works

### 1. Registration (Enrollment)
The user creates a profile by typing a standardized paragraph and clicking a series of random targets. The system calculates the user's **Baseline Metrics** (Average Dwell Time, Average Velocity) and saves them to `database.json`.

### 2. Authentication (Verification)
When logging in, the user performs the same tasks. The system compares the live data against the stored baseline using a weighted scoring algorithm:
* **High Score (>70%):** Access Granted.
* **Low Score (<70%):** Access Denied (even if the password is correct).
* **Zero Variance:** Trigger Bot Detection.

## 🔐 Admin Access

To view the registered users and their biometric data:
1.  Click the **"Admin Login"** link at the bottom right of the home screen.
2.  Enter the default password: `admin123`
3.  From here, you can view metrics or delete users.

## 🤝 Contributing

Contributions are welcome! Feel free to fork this repository and submit pull requests for new biometric features or UI improvements.

---
*Built by Ajumondes*