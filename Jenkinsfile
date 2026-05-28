pipeline {
    agent any

    parameters {
        choice(
            name: 'DEPLOY_ACTION',
            choices: ['DEPLOY_BOTH', 'DEPLOY_STABLE_ONLY', 'DEPLOY_CANARY_ONLY', 'ROLLBACK_CANARY'],
            description: 'Select the action to execute in the pipeline.'
        )
    }

    environment {
        IMAGE_NAME = 'react-canary-demo'
        STABLE_CONTAINER = 'react-stable'
        CANARY_CONTAINER = 'react-canary'
        STABLE_PORT = '3000'
        CANARY_PORT = '3001'
    }

    stages {
        stage('Initialize Environment') {
            steps {
                echo 'Checking for system CLI tools...'
                sh 'docker --version'
            }
        }

        stage('Build Stable Image (V1)') {
            when {
                expression { 
                    return params.DEPLOY_ACTION == 'DEPLOY_BOTH' || params.DEPLOY_ACTION == 'DEPLOY_STABLE_ONLY'
                }
            }
            steps {
                echo 'Building Stable React Image (V1)...'
                // Pass build-time argument to output version 1 Sapphire theme
                sh 'docker build --build-arg VITE_APP_VERSION=v1 -t ${IMAGE_NAME}:stable .'
            }
        }

        stage('Build Canary Image (V2)') {
            when {
                expression { 
                    return params.DEPLOY_ACTION == 'DEPLOY_BOTH' || params.DEPLOY_ACTION == 'DEPLOY_CANARY_ONLY'
                }
            }
            steps {
                echo 'Building Canary React Image (V2)...'
                // Pass build-time argument to output version 2 Emerald theme
                sh 'docker build --build-arg VITE_APP_VERSION=v2 -t ${IMAGE_NAME}:canary .'
            }
        }

        stage('Deploy Stable Container (Port 3000)') {
            when {
                expression { 
                    return params.DEPLOY_ACTION == 'DEPLOY_BOTH' || params.DEPLOY_ACTION == 'DEPLOY_STABLE_ONLY'
                }
            }
            steps {
                echo 'Deploying Stable Container...'
                sh """
                    # Gracefully clean up existing stable container if running
                    if docker ps -a --format '{{.Names}}' | grep -Eq "^${STABLE_CONTAINER}\$"; then
                        echo "Found existing container ${STABLE_CONTAINER}. Stopping and removing..."
                        docker stop ${STABLE_CONTAINER}
                        docker rm -f ${STABLE_CONTAINER}
                    fi
                    
                    # Spin up Stable container mapping port 3000 -> 80
                    docker run -d --name ${STABLE_CONTAINER} -p ${STABLE_PORT}:80 ${IMAGE_NAME}:stable
                    
                    # Wait 3 seconds for container to initialize
                    sleep 3
                """
            }
        }

        stage('Verify Stable Health') {
            when {
                expression { 
                    return params.DEPLOY_ACTION == 'DEPLOY_BOTH' || params.DEPLOY_ACTION == 'DEPLOY_STABLE_ONLY'
                }
            }
            steps {
                echo 'Running automated health probe on Stable container...'
                // Simple curl checking for HTTP 200 on port 3000
                sh 'curl -f http://localhost:3000 || (echo "Stable container health check failed!" && exit 1)'
                echo '✅ Stable container health check passed! Active at http://localhost:3000'
            }
        }

        stage('Deploy Canary Container (Port 3001)') {
            when {
                expression { 
                    return params.DEPLOY_ACTION == 'DEPLOY_BOTH' || params.DEPLOY_ACTION == 'DEPLOY_CANARY_ONLY'
                }
            }
            steps {
                echo 'Deploying Canary Container...'
                sh """
                    # Gracefully clean up existing canary container if running
                    if docker ps -a --format '{{.Names}}' | grep -Eq "^${CANARY_CONTAINER}\$"; then
                        echo "Found existing container ${CANARY_CONTAINER}. Stopping and removing..."
                        docker stop ${CANARY_CONTAINER}
                        docker rm -f ${CANARY_CONTAINER}
                    fi
                    
                    # Spin up Canary container mapping port 3001 -> 80
                    docker run -d --name ${CANARY_CONTAINER} -p ${CANARY_PORT}:80 ${IMAGE_NAME}:canary
                    
                    # Wait 3 seconds for container to initialize
                    sleep 3
                """
            }
        }

        stage('Verify Canary Health') {
            when {
                expression { 
                    return params.DEPLOY_ACTION == 'DEPLOY_BOTH' || params.DEPLOY_ACTION == 'DEPLOY_CANARY_ONLY'
                }
            }
            steps {
                echo 'Running automated health probe on Canary container...'
                // Simple curl checking for HTTP 200 on port 3001
                sh 'curl -f http://localhost:3001 || (echo "Canary container health check failed!" && exit 1)'
                echo '✅ Canary container health check passed! Active at http://localhost:3001'
                echo '📢 Canary deployed successfully. Ready for user feedback routing splits.'
            }
        }

        stage('Execute Canary Rollback') {
            when {
                expression { 
                    return params.DEPLOY_ACTION == 'ROLLBACK_CANARY'
                }
            }
            steps {
                echo '🚨 INITIATING ROLLBACK PROCESS FOR CANARY CONTAINER...'
                sh """
                    if docker ps -a --format '{{.Names}}' | grep -Eq "^${CANARY_CONTAINER}\$"; then
                        echo "Stopping and destroying ${CANARY_CONTAINER} to eliminate faulty code exposure..."
                        docker stop ${CANARY_CONTAINER}
                        docker rm -f ${CANARY_CONTAINER}
                        echo "✅ Canary container successfully stopped. Traffic isolate fallback complete."
                    else
                        echo "No active canary container found to rollback. Safe state maintained."
                    fi
                """
            }
        }
    }

    post {
        success {
            echo '==================================================='
            echo '🎉 PIPELINE SUCCESSFUL'
            echo "Action executed: ${params.DEPLOY_ACTION}"
            echo 'Stable UI running: http://localhost:3000'
            script {
                if (params.DEPLOY_ACTION == 'DEPLOY_BOTH' || params.DEPLOY_ACTION == 'DEPLOY_CANARY_ONLY') {
                    echo 'Canary UI running: http://localhost:3001'
                }
            }
            echo '==================================================='
        }
        failure {
            echo '==================================================='
            echo '❌ PIPELINE FAILED'
            echo 'Review build logs above to inspect compilation errors or container port bindings.'
            echo '==================================================='
        }
    }
}
