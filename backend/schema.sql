CREATE TABLE IF NOT EXISTS User (
    userID VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL -- 'Player', 'Coach', or 'Administrator'
);

CREATE TABLE IF NOT EXISTS Schedule (
    scheduleID VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    time VARCHAR(20) NOT NULL,
    location VARCHAR(100) NOT NULL,
    eventType VARCHAR(30) NOT NULL -- 'Training' or 'Match'
);

CREATE TABLE IF NOT EXISTS Task (
    taskID VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    instructions TEXT NOT NULL,
    deadline DATE NOT NULL,
    maxScore INT NOT NULL,
    coachID VARCHAR(50),
    FOREIGN KEY (coachID) REFERENCES User(userID)
);

CREATE TABLE IF NOT EXISTS TaskSubmission (
    submissionID VARCHAR(50) PRIMARY KEY,
    taskID VARCHAR(50),
    playerID VARCHAR(50),
    filePath VARCHAR(255) NOT NULL,
    submissionDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) NOT NULL, -- 'Submitted', 'Draft', 'Graded', or 'Resubmission Required'
    score FLOAT NULL,
    feedback TEXT NULL,
    FOREIGN KEY (taskID) REFERENCES Task(taskID) ON DELETE CASCADE,
    FOREIGN KEY (playerID) REFERENCES User(userID)
);

CREATE TABLE IF NOT EXISTS TacticalSheet (
    sheetID VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    filePath VARCHAR(255) NOT NULL,
    uploadDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    coachID VARCHAR(50),
    FOREIGN KEY (coachID) REFERENCES User(userID)
);

CREATE TABLE IF NOT EXISTS Notification (
    notificationID VARCHAR(50) PRIMARY KEY,
    message TEXT NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed test accounts
INSERT IGNORE INTO User (userID, name, email, password, role) VALUES
('u-admin-1', 'Alice Admin', 'admin@sporttrack.com', 'admin123', 'Administrator'),
('u-coach-1', 'Bob Coach', 'coach@sporttrack.com', 'coach123', 'Coach'),
('u-player-1', 'Charlie Player', 'player@sporttrack.com', 'player123', 'Player');

-- Seed sample task
INSERT IGNORE INTO Task (taskID, title, instructions, deadline, maxScore, coachID) VALUES
('t-1', 'Match Video Analysis', 'Upload your tactical breakdown of the last match.', '2026-12-20', 100, 'u-coach-1');

-- Seed sample schedule
INSERT IGNORE INTO Schedule (scheduleID, title, date, time, location, eventType) VALUES
('s-1', 'Evening Training Session', '2026-12-16', '18:30', 'Main Pitch', 'Training'),
('s-2', 'League Match vs Rivals', '2026-12-19', '15:00', 'City Stadium', 'Match');