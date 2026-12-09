pipeline {
    agent any

    environment {
        IMAGE_NAME = 'shop-app'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Verify Tools') {
            steps {
                sh '''
                    node --version
                    npm --version
                    git --version
                    docker --version
                '''
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Run Tests') {
            steps {
                sh 'npm test'
            }
        }

        stage('SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarQube') {
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    script {
                        def qualityGate = waitForQualityGate()

                        if (qualityGate.status != 'OK') {
                            error "SonarQube Quality Gate failed: ${qualityGate.status}"
                        }

                        echo 'SonarQube Quality Gate passed!'
                    }
                }
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    env.GIT_SHA = sh(
                        script: 'git rev-parse --short=7 HEAD',
                        returnStdout: true
                    ).trim()

                    env.IMAGE_TAG = "${BUILD_NUMBER}-${env.GIT_SHA}"
                    env.BUILT_IMAGE = "${IMAGE_NAME}:${env.IMAGE_TAG}"
                }

                sh 'docker build -t "$BUILT_IMAGE" .'
            }
        }

        stage('Verify Docker Image') {
            steps {
                sh 'docker image inspect "$BUILT_IMAGE"'
            }
        }
    }

    post {
        success {
            echo 'CI PIPELINE SUCCESSFUL!'
            echo "Docker image: ${env.BUILT_IMAGE}"
        }

        failure {
            echo 'CI PIPELINE FAILED. Check the console output.'
        }

        always {
            echo 'Pipeline execution completed.'
        }
    }
}
