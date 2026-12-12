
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
                    trivy --version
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

        stage('Trivy Security Scan') {
            steps {
                echo 'Scanning Docker image for vulnerabilities...'

                sh '''
                    trivy image \
                      --scanners vuln \
                      --severity HIGH,CRITICAL \
                      --exit-code 1 \
                      "$BUILT_IMAGE"
                '''

                echo 'Trivy security scan passed!'
            }
        }

        stage('Push Image to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        echo "$DOCKERHUB_TOKEN" | docker login \
                            -u "$DOCKERHUB_USER" \
                            --password-stdin

                        docker tag "$BUILT_IMAGE" \
                            "$DOCKERHUB_USER/shop-app:$IMAGE_TAG"

                        docker push "$DOCKERHUB_USER/shop-app:$IMAGE_TAG"

                        docker logout
                    '''
                }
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
            echo "Docker Hub image: ${env.DOCKERHUB_USER}/shop-app:${env.IMAGE_TAG}"
        }

        failure {
            echo 'CI PIPELINE FAILED. Check the console output.'
        }

        always {
            echo 'Pipeline execution completed.'
        }
    }
}

