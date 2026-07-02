#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("source-map-support/register");
const cdk = __importStar(require("aws-cdk-lib"));
const expense_tracker_services_deploy_stack_1 = require("../lib/expense_tracker_services_deploy-stack");
const expense_services_stack_1 = require("../lib/expense_services-stack");
const expense_backend_services_stack_1 = require("../lib/expense_backend_services-stack");
const app = new cdk.App();
// Define the AWS environment
const env = {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
};
// Deploy VPC stack
const vpcStack = new expense_tracker_services_deploy_stack_1.ExpenseTrackerServicesDeployStack(app, 'ExpenseTrackerServicesDeployStack', {
    env, // Infra Stack
});
// Deploy MySQL and Kafka stack
const mysqlAndKafkaStack = new expense_services_stack_1.ExpenseTrackerServices(app, 'ExpenseTrackerServicesStack', {
    env, // Expense Tracker deps 
});
const backendServices = new expense_backend_services_stack_1.ExpenseBackendServices(app, 'ExpenseBackendServices', {
    env // Expense tracker backend services
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXdzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiYXdzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUNBLHVDQUFxQztBQUNyQyxpREFBbUM7QUFDbkMsd0dBQWlHO0FBQ2pHLDBFQUF1RTtBQUN2RSwwRkFBK0U7QUFFL0UsTUFBTSxHQUFHLEdBQUcsSUFBSSxHQUFHLENBQUMsR0FBRyxFQUFFLENBQUM7QUFFMUIsNkJBQTZCO0FBQzdCLE1BQU0sR0FBRyxHQUFHO0lBQ1YsT0FBTyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsbUJBQW1CO0lBQ3hDLE1BQU0sRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGtCQUFrQjtDQUN2QyxDQUFDO0FBRUYsbUJBQW1CO0FBQ25CLE1BQU0sUUFBUSxHQUFHLElBQUkseUVBQWlDLENBQUMsR0FBRyxFQUFFLG1DQUFtQyxFQUFFO0lBQy9GLEdBQUcsRUFBRyxjQUFjO0NBQ3JCLENBQUMsQ0FBQztBQUVILCtCQUErQjtBQUMvQixNQUFNLGtCQUFrQixHQUFHLElBQUksK0NBQXNCLENBQUMsR0FBRyxFQUFFLDZCQUE2QixFQUFFO0lBQ3hGLEdBQUcsRUFBRyx3QkFBd0I7Q0FDL0IsQ0FBQyxDQUFDO0FBRUgsTUFBTSxlQUFlLEdBQUcsSUFBSSx1REFBc0IsQ0FBQyxHQUFHLEVBQUUsd0JBQXdCLEVBQUU7SUFDaEYsR0FBRyxDQUFDLG1DQUFtQztDQUN4QyxDQUFDLENBQUEiLCJzb3VyY2VzQ29udGVudCI6WyIjIS91c3IvYmluL2VudiBub2RlXG5pbXBvcnQgJ3NvdXJjZS1tYXAtc3VwcG9ydC9yZWdpc3Rlcic7XG5pbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0IHsgRXhwZW5zZVRyYWNrZXJTZXJ2aWNlc0RlcGxveVN0YWNrIH0gZnJvbSAnLi4vbGliL2V4cGVuc2VfdHJhY2tlcl9zZXJ2aWNlc19kZXBsb3ktc3RhY2snO1xuaW1wb3J0IHsgRXhwZW5zZVRyYWNrZXJTZXJ2aWNlcyB9IGZyb20gJy4uL2xpYi9leHBlbnNlX3NlcnZpY2VzLXN0YWNrJztcbmltcG9ydCB7IEV4cGVuc2VCYWNrZW5kU2VydmljZXMgfSBmcm9tICcuLi9saWIvZXhwZW5zZV9iYWNrZW5kX3NlcnZpY2VzLXN0YWNrJztcblxuY29uc3QgYXBwID0gbmV3IGNkay5BcHAoKTtcblxuLy8gRGVmaW5lIHRoZSBBV1MgZW52aXJvbm1lbnRcbmNvbnN0IGVudiA9IHtcbiAgYWNjb3VudDogcHJvY2Vzcy5lbnYuQ0RLX0RFRkFVTFRfQUNDT1VOVCxcbiAgcmVnaW9uOiBwcm9jZXNzLmVudi5DREtfREVGQVVMVF9SRUdJT04sXG59O1xuXG4vLyBEZXBsb3kgVlBDIHN0YWNrXG5jb25zdCB2cGNTdGFjayA9IG5ldyBFeHBlbnNlVHJhY2tlclNlcnZpY2VzRGVwbG95U3RhY2soYXBwLCAnRXhwZW5zZVRyYWNrZXJTZXJ2aWNlc0RlcGxveVN0YWNrJywge1xuICBlbnYsICAvLyBJbmZyYSBTdGFja1xufSk7XG5cbi8vIERlcGxveSBNeVNRTCBhbmQgS2Fma2Egc3RhY2tcbmNvbnN0IG15c3FsQW5kS2Fma2FTdGFjayA9IG5ldyBFeHBlbnNlVHJhY2tlclNlcnZpY2VzKGFwcCwgJ0V4cGVuc2VUcmFja2VyU2VydmljZXNTdGFjaycsIHtcbiAgZW52LCAgLy8gRXhwZW5zZSBUcmFja2VyIGRlcHMgXG59KTtcblxuY29uc3QgYmFja2VuZFNlcnZpY2VzID0gbmV3IEV4cGVuc2VCYWNrZW5kU2VydmljZXMoYXBwLCAnRXhwZW5zZUJhY2tlbmRTZXJ2aWNlcycsIHtcbiAgZW52IC8vIEV4cGVuc2UgdHJhY2tlciBiYWNrZW5kIHNlcnZpY2VzXG59KSJdfQ==