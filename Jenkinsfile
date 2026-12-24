
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-26'
    }

    environment {
        SESSION_SECRET = 'ci-only-test-secret-not-for-production'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out Campus Notes source code'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing Node.js dependencies'
                sh 'node --version'
                sh 'npm --version'
                sh 'npm ci'
            }
        }

        stage('Test') {
            steps {
                echo 'Running automated tests'
                sh 'npm test'
            }
        }
    }

    post {
        success {
            echo 'Campus Notes CI pipeline completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }
    }
}
