
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-26'
    }

    environment {
        SESSION_SECRET = 'ci-only-test-secret-not-for-production'
        IMAGE_NAME = 'campus-notes'
        DOCKERHUB_REPO = 'nsanzineza/campus-notes'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out Campus Notes source code'
                checkout scm
            }
        }

        stage('Check Environment') {
            steps {
                sh 'node --version'
                sh 'npm --version'
                sh 'docker version'
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Unit Tests') {
            steps {
                sh 'npm test'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    docker build \
                      -t ${DOCKERHUB_REPO}:${BUILD_NUMBER} \
                      -t ${DOCKERHUB_REPO}:latest .
                '''
            }
        }

        stage('Verify Docker Image') {
            steps {
                sh 'docker image inspect ${DOCKERHUB_REPO}:${BUILD_NUMBER}'
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_TOKEN'
                )]) {
                    sh '''
                        set +x
                        echo "$DOCKER_TOKEN" | docker login \
                          --username "$DOCKER_USER" \
                          --password-stdin

                        docker push ${DOCKERHUB_REPO}:${BUILD_NUMBER}
                        docker push ${DOCKERHUB_REPO}:latest

                        docker logout
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CAMPUS NOTES PIPELINE SUCCESSFUL!'
            echo 'Tests passed, Docker image built and pushed.'
        }

        failure {
            echo 'PIPELINE FAILED! Check Console Output.'
        }

        always {
            echo 'Campus Notes CI pipeline execution completed.'
        }
    }
}
