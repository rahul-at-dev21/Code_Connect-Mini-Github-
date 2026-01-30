-- Code Connect Database Schema
-- Run this script in your MySQL Workbench

-- Create Database
CREATE DATABASE IF NOT EXISTS code_connect_db;
USE code_connect_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Repositories Table
CREATE TABLE IF NOT EXISTS repositories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    repo_name VARCHAR(255) NOT NULL,
    description TEXT,
    visibility ENUM('public', 'private') DEFAULT 'private',
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_visibility (visibility)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Files Table
CREATE TABLE IF NOT EXISTS files (
    id INT PRIMARY KEY AUTO_INCREMENT,
    repo_id INT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    version INT DEFAULT 1,
    uploaded_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (repo_id) REFERENCES repositories(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_repo_id (repo_id),
    INDEX idx_filename (filename)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Share Links Table
CREATE TABLE IF NOT EXISTS share_links (
    id INT PRIMARY KEY AUTO_INCREMENT,
    repo_id INT NOT NULL UNIQUE,
    share_token VARCHAR(255) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (repo_id) REFERENCES repositories(id) ON DELETE CASCADE,
    INDEX idx_share_token (share_token),
    INDEX idx_repo_id (repo_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Optional: Sample Insert Queries (uncomment to use)
/*
-- Sample User (password: 'password123')
INSERT INTO users (name, email, password) VALUES 
('John Doe', 'john@example.com', '$2b$10$rKZLvVZvKjH0dXqQxQxQxeO.HqQxQxQxQxQxQxQxQxQxQxQxQxQx');

-- Sample Repository
INSERT INTO repositories (repo_name, description, visibility, user_id) VALUES
('my-first-repo', 'This is my first repository', 'public', 1),
('private-project', 'Secret project files', 'private', 1);
*/

-- Verify Tables
SHOW TABLES;

-- Check table structures
DESCRIBE users;
DESCRIBE repositories;
DESCRIBE files;
DESCRIBE share_links;
