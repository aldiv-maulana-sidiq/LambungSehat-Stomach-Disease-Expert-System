# LambungSehat – Stomach Disease Expert System

**Web-Based Expert System for Early Diagnosis of Stomach Diseases Using Naive Bayes and MERN Stack**

## About The Project

LambungSehat is a web-based expert system designed to assist users in performing an initial diagnosis of stomach diseases based on symptoms experienced by users.

This application implements the Naive Bayes classification method to calculate the probability of several stomach diseases based on selected symptoms.

The application is developed using the MERN Stack (MongoDB, Express.js, React.js, and Node.js).

## Main Features

### User
- User registration and authentication
- Initial stomach disease diagnosis
- Naive Bayes classification
- Diagnosis results and recommendations
- Diagnosis history
- Disease information
- User profile management

### Admin
- Admin dashboard
- User account management
- Admin account management
- Disease management
- Symptom management
- Knowledge base management
- Diagnosis history management
- Blog management

## Technology Stack

| Technology | Usage |
|---|---|
| MongoDB Atlas | Database |
| Express.js | Backend Framework |
| React.js | Frontend Framework |
| Node.js | Runtime Environment |
| Tailwind CSS | User Interface |
| JWT | Authentication |
| Naive Bayes | Classification Method |

## Project Structure

```text
LambungSehat/
├── Backend LambungSehat/
├── Frontend LambungSehat/
├── screenshots/
├── .gitignore
└── README.md
```

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/USERNAME/lambungsehat-stomach-disease-expert-system.git
```

### 2. Backend Setup

```bash
cd "Backend LambungSehat"
npm install
```

Create a `.env` file based on `.env.example`, then configure the database connection and JWT secret.

Run backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd "Frontend LambungSehat"
npm install
```

Create a `.env` file based on `.env.example`.

Run frontend:

```bash
npm run dev
```

## Diagnosis Method

This application uses the Naive Bayes method to calculate the probability of stomach diseases based on symptoms selected by users.

The system currently covers:
- Dyspepsia
- Gastritis
- Gastroesophageal Reflux Disease (GERD)

## Disclaimer

LambungSehat is an initial diagnostic support system and is not a substitute for professional medical examination or diagnosis.

## Developer

Developed as an undergraduate final project.

**Project:** LambungSehat – Stomach Disease Expert System  
**Method:** Naive Bayes  
**Architecture:** MERN Stack