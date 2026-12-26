
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-26'
    }

    environment {
        SESSION_SECRET = 'ci-only-test-secret-not-for-production'
        IMAGE_NAME = 'campus-notes'
    }

    stages {

        // STAGE 1: CHECKOUT SOURCE CODE
        stage('Checkout') {
            steps {
                echo 'Checking out Campus Notes source code'
                checkout scm
            }
        }

        // STAGE 2: CHECK NODE AND NPM
        stage('Check Environment') {
            steps {
                echo 'Checking Node.js and npm versions'

                sh 'node --version'
                sh 'npm --version'

                echo 'Checking Docker availability'
                sh 'docker version'
            }
        }

        // STAGE 3: INSTALL DEPENDENCIES
        stage('Install Dependencies') {
            steps {
                echo 'Installing Node.js dependencies'

                sh 'npm ci'
            }
        }

        // STAGE 4: RUN AUTOMATED TESTS
        stage('Test') {
            steps {
                echo 'Running Campus Notes automated tests'

                sh 'npm test'
            }
        }

        // STAGE 5: BUILD DOCKER IMAGE
        stage('Build Docker Image') {
            steps {
                echo 'Building Campus Notes Docker image'

                sh 'docker build -t ${IMAGE_NAME}:${BUILD_NUMBER} -t ${IMAGE_NAME}:latest .'
            }
        }

        // STAGE 6: VERIFY DOCKER IMAGE
        stage('Verify Docker Image') {
            steps {
                echo 'Verifying Docker image'

                sh 'docker image inspect ${IMAGE_NAME}:${BUILD_NUMBER}'

                sh 'docker images ${IMAGE_NAME}'
            }
        }
    }

    post {

        success {
            echo '======================================'
            echo 'CAMPUS NOTES PIPELINE SUCCESSFUL!'
            echo 'Tests passed and Docker image built.'
            echo '======================================'
        }

        failure {
            echo '======================================'
            echo 'PIPELINE FAILED!'
            echo 'Check Console Output for errors.'
            echo '======================================'
        }

        always {
            echo 'Campus Notes CI pipeline execution completed.'
        }
    }
}
